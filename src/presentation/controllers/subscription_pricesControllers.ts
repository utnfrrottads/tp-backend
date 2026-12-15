import { Request, Response } from "express";
import { MessageResponse } from "../../auth/responses/Message.response";
import { IdParams } from "../../contracts/common/id_param";
import { addSubcription_priceRequest } from "../../contracts/requests/subscription_prices/addSubscriptionPrice.request";
import { ErrorHelper } from "../../core/helpers/error.helper";
import * as models from "../../models/index";

const getPriceByDate = async  (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const response = await models.SubscriptionPrices.findOne({
      where: { effectiveDate: req.params },
    });
    if (response != null) {
      return res.status(200).json(MessageResponse.Ok(response));
    } else {
      return res.status(404).json(MessageResponse.Error("Price Not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const addPrice = async (req: Request<{},{},addSubcription_priceRequest>, res: Response<MessageResponse<unknown>>)  => {
  try {
    const SubscriptionPrices = req.body.SubscriptionPrices;
    const price = req.body.price;
    if (!SubscriptionPrices) {
      return res
        .status(400)
        .json(MessageResponse.Error("SubscriptionPrices field is required."));
    }
    if (!price) {
      return res
        .status(400)
        .json(MessageResponse.Error("price field is required."));
    }
    const subscriptionInstance = models.SubscriptionPrices.build(req.body);
    await subscriptionInstance.save();
    res.status(200).json(MessageResponse.Ok(subscriptionInstance));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getAllPrice = async (req: Request, res: Response<MessageResponse<unknown>>) => {
  try {
    const response = await models.SubscriptionPrices.findAll();
    return res.status(200).json(MessageResponse.Ok(response));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const deletePrice = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const priceID = req.params.id;
    const price = await models.SubscriptionPrices.findByPk(priceID);
    if (price) {
      await price.destroy();
      res
        .status(200)
        .json(MessageResponse.Ok("Price deleted successfully"));
    } else {
      res.status(404).json(MessageResponse.Error("Price not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};
export { addPrice, deletePrice, getAllPrice, getPriceByDate };

