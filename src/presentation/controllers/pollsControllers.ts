import { Request, Response } from "express";
import Sequelize from "sequelize";
import { MessageResponse } from "../../auth/responses/Message.response";
import { IdParams } from "../../contracts/common/id_param";
import { addPollsRequest } from "../../contracts/requests/polls/addPolls.request";
import { updatePollsRequest } from "../../contracts/requests/polls/updatePolls.request";
import { ErrorHelper } from "../../core/helpers/error.helper";
import * as models from "../../models/index";

const getPollsById = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const PollsID = req.params.id;
    const response = await models.Polls.findByPk(PollsID, {
      include: { all: true },
    });
    if (response != null) {
      return res.status(200).json(MessageResponse.Ok(response));
    } else {
      return res.status(404).json(MessageResponse.Error("Polls not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getTodaysPoll = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const TODAY = new Date();
    const response = await models.Polls.findOne({
      attributes: {
        include: [
          [
            Sequelize.literal(`
      (SELECT COUNT(*) FROM poll_values join user_votes on poll_values.id = user_votes.pollValueId where poll_values.pollId= polls.id  ) 
      `),
            "totalVotes",
          ],
        ],
      },
      include: [
        { model: models.Categories },
        {
          model: models.PollValues,
          attributes: {
            include: [
              [
                Sequelize.literal(`
            (SELECT COUNT(*) FROM user_votes WHERE user_votes.pollValueId = poll_values.id group by user_votes.pollValueId) 
            `),
                "votesByUsers",
              ],
            ],
          },
        },
      ],
      where: {
        pollDate: TODAY,
      },
    });
    if (response != null) {
      return res.status(200).json(MessageResponse.Ok(response));
    } else {
      return res.status(404).json(MessageResponse.Error("Poll not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getAllPolls = async (req: Request, res: Response<MessageResponse<unknown>>) => {
  const categoryId = req.query.categoryId;
  const conditions = [{}];
  if (categoryId != null) {
    conditions.push({ categoryId: categoryId });
  }
  try {
    const response = await models.Polls.findAll({
      include: [
        {
          model: models.PollValues,
          attributes: ["id", "description"],
        },
        {
          model: models.Categories,
        },
      ],
      where: conditions,
    });
    return res.status(200).json(MessageResponse.Ok(response));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const addPolls = async (req: Request<{},{},addPollsRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const { categoryId, description, pollDate } = req.body;
    if (!categoryId) {
      return res
        .status(400)
        .json(MessageResponse.Error("categoryId field is required."));
    }
    if (!description) {
      return res
        .status(400)
        .json(MessageResponse.Error("description field is required."));
    }
    if (!pollDate) {
      return res
        .status(400)
        .json(MessageResponse.Error( "pollDate field is required."));
    }
    const sameDatePoll = await models.Polls.findOne({ where: { pollDate } });
    if (sameDatePoll) {
      res.status(409).json({ msg: "Poll date already taken", error: true });
    }
    if (!sameDatePoll) {
      const PollsInstance = await models.Polls.create(req.body, {
        include: [models.PollValues],
      });
      res.status(200).json(MessageResponse.Ok(PollsInstance));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};
const updatePolls = async (req: Request<IdParams,{},updatePollsRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const PollsID = req.params.id;
    const Polls = await models.Polls.findByPk(PollsID);
    const PollValues = req.body.poll_values;
    const pollDate = req.body.pollDate;
    const sameDatePoll = await models.Polls.findOne({
      where: { pollDate },
    });
    if (sameDatePoll == null || sameDatePoll.getDataValue("id") == PollsID) {
      if (Polls) {
        await Polls.update(req.body);
        res.status(200).json(MessageResponse.Ok(Polls));
      } else {
        res.status(404).json(MessageResponse.Error("Poll not found"));
      }
      if (PollValues) {
        PollValues.forEach(async (pollValueInstance: any) => {
          if (
            pollValueInstance.description == "" &&
            pollValueInstance.id != null
          ) {
            const pollvalue = await models.PollValues.destroy({
              where: { id: pollValueInstance.id },
            });
          } else {
            const [pollvalue, created] = await models.PollValues.upsert({
              id: pollValueInstance.id,
              PollId: pollValueInstance.PollId,
              description: pollValueInstance.description,
            });
          }
        });
      }
    } else
      return res.status(409).json(MessageResponse.Error("Already taken"));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const deletePolls = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const PollsID = req.params.id;
    const Polls = await models.Polls.findByPk(PollsID);
    if (Polls) {
      await Polls.destroy();
      res.status(200).json(MessageResponse.Ok(Polls));
    } else {
      res.status(404).json(MessageResponse.Error("Poll not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

export {
  addPolls,
  deletePolls,
  getAllPolls,
  getPollsById,
  getTodaysPoll,
  updatePolls
};

