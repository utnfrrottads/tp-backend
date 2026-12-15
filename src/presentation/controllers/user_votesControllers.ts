import { Request, Response } from "express";
import { MessageResponse } from "../../auth/responses/Message.response";
import { IdParams } from "../../contracts/common/id_param";
import { addUser_votesRequest } from "../../contracts/requests/user_votes/addUser_votes.request";
import { updateUser_votesRequest } from "../../contracts/requests/user_votes/updateUser_votes.request";
import { ErrorHelper } from "../../core/helpers/error.helper";
import * as models from "../../models/index";
const { Op } = require("sequelize");

const getUserVotesById = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const { userId, pollId } = req.body;
    const response = await models.UserVotes.findOne({
      where: {
        [Op.and]: [{ userId: userId }, { pollId: pollId }],
      },
    });
    if (response != null) {
      return res.status(200).json(MessageResponse.Ok(response));
    } else {
      return res.status(404).json(MessageResponse.Error("User Vote not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getAllUserVotes = async (req: Request, res: Response<MessageResponse<unknown>>) => {
  try {
    const response = await models.UserVotes.findAll();
    return res.status(200).json(MessageResponse.Ok(response));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const addUserVotes = async (req: Request<{},{},addUser_votesRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const { userId, pollId, pollValueId } = req.body;
    if (!userId) {
      return res
        .status(400)
        .json(MessageResponse.Error("user Id field is required."));
    }
    if (!pollId) {
      return res
        .status(400)
        .json(MessageResponse.Error("poll Id field is required."));
    }
    if (!pollValueId) {
      return res
        .status(400)
        .json(MessageResponse.Error("poll value id field is required."));
    }
    const response = await models.UserVotes.findOne({
      where: { pollId, userId },
    });
    if (!response) {
      const userVoteInstance = models.UserVotes.build(req.body);
      await userVoteInstance.save();
      res.status(200).json(MessageResponse.Ok(userVoteInstance));
    } else {
      await response.update({ pollValueId: pollValueId });
      res.status(200).json(MessageResponse.Ok(response));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};
const updateUserVotes = async (req:Request<IdParams,{},updateUser_votesRequest>,res:Response<MessageResponse<unknown>>) => {
  try {
    const userVotesID = req.params.id;
    const userVotes = await models.UserVotes.findByPk(userVotesID);

    if (userVotes) {
      userVotes.set(req.body);
      await userVotes.save();
      res.status(200).json(MessageResponse.Ok(userVotes));
    } else {
      res.status(404).json(MessageResponse.Error("User Not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const deleteUserVotes = async (req:Request<IdParams>,res:Response<MessageResponse<unknown>>) => {
  try {
    const userVotesID = req.params.id;
    const userVotes = await models.UserVotes.findByPk(userVotesID);
    if (userVotes) {
      await userVotes.destroy();
      res
        .status(200)
        .json({
          data: userVotes,
          error: false,
          msg: "User vote deleted successfully.",
        });
    } else {
      res.status(404).json(MessageResponse.Error("User vote not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

export {
  addUserVotes,
  deleteUserVotes,
  getAllUserVotes,
  getUserVotesById,
  updateUserVotes
};

