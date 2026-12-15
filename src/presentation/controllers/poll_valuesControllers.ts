import { Request, Response } from "express";
import { MessageResponse } from "../../auth/responses/Message.response";
import { IdParams } from "../../contracts/common/id_param";
import { addPollValuesRequest } from "../../contracts/requests/poll_values/addPollValues.request";
import { updatePollValuesRequest } from "../../contracts/requests/poll_values/updatePollValues.request";
import { ErrorHelper } from "../../core/helpers/error.helper";
import * as models from "../../models/index";

const getPollValuesById = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const pollValuesID = req.params.id;
    const response = await models.PollValues.findByPk(pollValuesID);
    if (response != null) {
      return res.status(200).json(MessageResponse.Ok(response));
    } else {
      return res.status(404).json(MessageResponse.Error("Poll values not found."));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getAllPollValues = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const response = await models.PollValues.findAll();
    return res.status(200).json(MessageResponse.Ok(response));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const addPollValues = async (req: Request<{},{},addPollValuesRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const pollId = req.body.pollId;
    const description = req.body.description;

    if (!pollId) {
      return res
        .status(400)
        .json({ msg: "pollId field is required.", error: true });
    }

    if (!description) {
      return res
        .status(400)
        .json({ msg: "description field is required.", error: true });
    }
    const pollValuesInstance = models.PollValues.build(req.body);
    await pollValuesInstance.save();
    res.status(200).json(MessageResponse.Ok(pollValuesInstance));
  } catch (error) {
    return res.status(500).json(MessageResponse.Error("Poll values not found."));
  }
};
const updatePollValues = async (req: Request<IdParams,{},updatePollValuesRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const pollValuesID = req.params.id;
    const pollValue = await models.PollValues.findByPk(pollValuesID);

    if (pollValue) {
      pollValue.set(req.body);
      await pollValue.save();
      res.status(200).json(MessageResponse.Ok(pollValue));
    } else {
      res.status(404).json(MessageResponse.Error("Poll values not found."));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const deletePollValues = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const pollValuesID = req.params.id;
    const pollValue = await models.PollValues.findByPk(pollValuesID);
    if (pollValue) {
      await pollValue.destroy();
      res
        .status(200)
        .json({
          data: pollValue,
          error: false,
          msg: "PollValue deleted successfully.",
        });
    } else {
      res.status(404).json(MessageResponse.Error("Poll values not found."));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};
export {
  addPollValues,
  deletePollValues,
  getAllPollValues,
  getPollValuesById,
  updatePollValues
};

