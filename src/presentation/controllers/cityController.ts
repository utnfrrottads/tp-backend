import { Request, Response } from "express";
import { MessageResponse } from "../../auth/responses/Message.response";
import { IdParams } from "../../contracts/common/id_param";
import { addCitiesRequest } from "../../contracts/requests/cities/addCities.request";
import { updateCitiesRequest } from "../../contracts/requests/cities/updateCities.request";
import { ErrorHelper } from "../../core/helpers/error.helper";
import * as models from "../../models/index";

const getCitiesById = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const citiesID = req.params.id;
    const response = await models.Cities.findByPk(citiesID);
    if (response != null) {
      return res.status(200).json(MessageResponse.Ok(response));
    } else {
      return res.status(404).json(MessageResponse.Error("City not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getAllCities = async (req: Request, res: Response<MessageResponse<unknown>>) => {
  try {
    const response = await models.Cities.findAll();
    return res.status(200).json(MessageResponse.Ok(response));
      } catch (error) {
        return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const addCities = async (req: Request<{},{},addCitiesRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const name = req.body.name;
    const provinceId = req.body.provinceId;

    if (!name) {
      return res
        .status(400)
        .json({ msg: "name field is required.", error: true });
    }
    if (!provinceId) {
      return res
        .status(400)
        .json({ msg: "provinceId field is required.", error: true });
    }
    const cityInstance = models.Cities.build(req.body);
    await cityInstance.save();
    res.status(200).json(MessageResponse.Ok(cityInstance));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const updateCities = async (req: Request<IdParams,{},updateCitiesRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const citiesID = req.params.id;
    const cityInstance = await models.Cities.findByPk(citiesID);

    if (cityInstance) {
      cityInstance.set(req.body);
      await cityInstance.save();
      res.status(200).json(MessageResponse.Ok(cityInstance));
    } else {
      res.status(404).json(MessageResponse.Error("City not found"));
      ;
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const deleteCities = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const citiesID = req.params.id;
    const cityInstance = await models.Cities.findByPk(citiesID);
    if (cityInstance) {
      await cityInstance.destroy();
      res.status(200).json({
        data: cityInstance,
        error: false,
        msg: "City deleted successfully.",
      });
    } else {
      res.status(404).json(MessageResponse.Error("City not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};
export { addCities, deleteCities, getAllCities, getCitiesById, updateCities };

