import { Request, Response } from "express";
import { MessageResponse } from "../../auth/responses/Message.response";
import { IdParams } from "../../contracts/common/id_param";
import { addProvinceRequest } from "../../contracts/requests/provinces/addProvinces.request";
import { updateProvinceRequest } from "../../contracts/requests/provinces/updateProcinces.request";
import { ErrorHelper } from "../../core/helpers/error.helper";
import * as models from "../../models/index";

const getProvincesById = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const provincesID = req.params.id;
    const response = await models.Provinces.findByPk(provincesID);
    if (response != null) {
      return res.status(200).json(MessageResponse.Ok(response));
    } else {
      return res.status(404).json(MessageResponse.Error("Province not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getAllProvinces = async (req: Request, res: Response<MessageResponse<unknown>>) => {
  try {
    const response = await models.Provinces.findAll();
    return res.status(200).json(MessageResponse.Ok(response));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const addProvinces = async (req: Request<{},{},addProvinceRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const name = req.body.name;

    if (!name) {
      return res.status(400).json(MessageResponse.Error("name field is required."));
    }
    const provinceInstance = models.Provinces.build(req.body);
    await provinceInstance.save();
    res.status(200).json(MessageResponse.Ok(provinceInstance));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};
const updateProvinces = async (req: Request<IdParams,{},updateProvinceRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const provincesID = req.params.id;
    const province = await models.Provinces.findByPk(provincesID);

    if (province) {
      province.set(req.body);
      await province.save();
      res.status(200).json(MessageResponse.Ok(province));
    } else {
      res.status(404).json(MessageResponse.Error("Province not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const deleteProvinces = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const provincesID = req.params.id;
    const province = await models.Provinces.findByPk(provincesID);
    if (province) {
      await province.destroy();
      res
        .status(200)
        .json(MessageResponse.Ok("Province deleted successfully."));
    } else {
      res.status(404).json(MessageResponse.Error("Province not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};
export {
  addProvinces,
  deleteProvinces,
  getAllProvinces,
  getProvincesById,
  updateProvinces
};

