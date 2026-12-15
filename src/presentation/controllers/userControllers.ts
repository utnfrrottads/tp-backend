import { v2 } from "cloudinary";
import { Request, Response } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import process from "node:process";
import { MessageResponse } from "../../auth/responses/Message.response";
import { IdParams } from "../../contracts/common/id_param";
import { addUserRequest } from "../../contracts/requests/user/addUser.request";
import { changePasswordRequest } from "../../contracts/requests/user/changePassword.request";
import { emailxistRequest } from "../../contracts/requests/user/emailExist.request";
import { loginRequest } from "../../contracts/requests/user/login.request";
import { updateUserRequest } from "../../contracts/requests/user/updateUser.request";
import { userExistRequest } from "../../contracts/requests/user/userExist.request";
import { ErrorHelper } from "../../core/helpers/error.helper";
import * as models from "../../models/index";
const cloudinary = v2;

const getUserById = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const userID = req.params.id;
    const response = await models.User.findByPk(userID);
    if (response != null) {
      return res.status(200).json(MessageResponse.Ok(response));
    } else {
      return res.status(404).json(MessageResponse.Error("User Not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const changePassword = async (req: Request<{},{},changePasswordRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const { id, newPassword, oldPassword } = req.body;
    if (!newPassword) {
      return res
        .status(400)
        .json({ msg: "new password field is required.", error: true });
    }
    if (!oldPassword) {
      return res
        .status(400)
        .json({ msg: "old password field is required.", error: true });
    }
    if (!id) {
      return res
        .status(400)
        .json({ msg: "userId field is required.", error: true });
    }
    const response: any = await models.User.findByPk(id);
    if (response != null) {
      if (response.password == oldPassword) {
        response.update({ password: newPassword });
        return res.status(200).json((MessageResponse.Ok(response)));
      } else {
        return res.status(404).json({ msg: `Wrong password.`, error: true });
      }
    } else {
      return res.status(404).json({ msg: `User not found.`, error: true });
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getAllUser = async (req: Request, res: Response<MessageResponse<unknown>>) => {
  try {
    const response = await models.User.findAll();
    return res.status(200).json((MessageResponse.Ok(response)));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};
const userExist = async (req: Request<userExistRequest>, res: Response) => {
  try {
    const username = req.params.username;
    const response = await models.User.findOne({ where: { username } });
    if (response != null) {
      return res
        .status(200)
        .json({ msg: `User exist.`, error: false, exist: true });
    } else {
      return res
        .status(200)
        .json({ msg: `User not found.`, error: false, exist: false });
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};
const emailExist = async (req: Request<emailxistRequest>, res: Response) => {
  try {
    const email = req.params.email;
    const response = await models.User.findOne({ where: { email } });
    if (response != null) {
      return res
        .status(200)
        .json({ msg: `Email exist.`, error: false, exist: true });
    } else {
      return res
        .status(200)
        .json({ msg: `Email not found.`, error: false, exist: false });
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const addUser = async (req: Request<{},{},addUserRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const { name, surname, username, password, role, email, phoneNumber } =
      req.body;

    if (!name) {
      return res
        .status(400)
        .json(MessageResponse.Ok("name field is required."));
    }
    if (!surname) {
      return res
        .status(400)
        .json(MessageResponse.Ok("surname field is required."));
    }
    if (!username) {
      return res
        .status(400)
        .json(MessageResponse.Ok("username field is required."));
    }
    if (!password) {
      return res
        .status(400)
        .json(MessageResponse.Ok("password field is required."));
    }
    if (!email) {
      return res
        .status(400)
        .json(MessageResponse.Ok("email field is required."));
    }
    if (!role) {
      return res
        .status(400)
        .json(MessageResponse.Ok("role field is required."));
    }
    if (!phoneNumber) {
      return res
        .status(400)
        .json(MessageResponse.Ok("phone number field is required."))
    }
    const alreadyExistingUser = await models.User.findOne({
      where: { username },
    });

    if (alreadyExistingUser === null) {
      const userInstance = models.User.build(req.body);
      await userInstance.save();
      res.status(200).json(MessageResponse.Ok(userInstance));
    } else {
      res.status(409).json(MessageResponse.Error("User already exist"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};
const updateUser = async (req: Request<IdParams,{},updateUserRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const userID = req.params.id;
    const user = await models.User.findByPk(userID);
    let img;
    if (req.files) {
      if (Object.keys(req.files).length !== 0) {
        img =(req as any).files["myImage"][0];
      }
    }
    if (img) {
      const options = {
        use_filename: false,
        unique_filename: false,
        overwrite: true,
      };
      const result = await cloudinary.uploader.upload(img.path, options);
      req.body.path_img =
        "https://res.cloudinary.com/clawgames/image/upload/w_1000,ar_16:9,c_fill/" +
        result.public_id;
    }
    if (user) {
      user.set(req.body);
      await user.save();
      res.status(200).json(MessageResponse.Ok(user));
    } else {
      res.status(404).json(MessageResponse.Error("User not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const deleteUser = async (req:  Request<IdParams>,res: Response<MessageResponse<unknown>>) => {
  try {
    const userID = req.params.id;
    const user = await models.User.findByPk(userID);
    if (user) {
      await user.destroy();
      res
        .status(200)
        .json(MessageResponse.Ok("User deleted successfully"));
    } else {
      res.status(404).json(MessageResponse.Error("User not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getUserByIdWithPosts = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const userID = req.params.id;
    const response = await models.User.findByPk(userID, {
      include: [
        {
          model: models.Posts,
          include: [{ model: models.Categories, paranoid: false }],
        },
      ],
    });
    if (response != null) {
      return res.status(200).json(MessageResponse.Ok(response));
    } else {
      return res.status(404).json(MessageResponse.Error("User not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const login = async (req: Request<{},{},loginRequest>, res: Response<MessageResponse<unknown>>, next: any) => {
  const body = req.body;
  try {
    const user = await loginCore(body);
    if (user) return res.status(200).send(MessageResponse.Ok(user));
    else return res.status(404).send(MessageResponse.Error("User or password are incorrect"));
  } catch (error) {
    return next(error);
  }
};

const loginCore = async (usernPass: loginRequest) => {
  const userLogin = await loginRepository(usernPass);
  if (userLogin) {
    const userToJson = userLogin.toJSON();
    if (userToJson) {
      let PassMatch = false;
      if (usernPass.password === userToJson.password) {
        PassMatch = true;
      }
      if (PassMatch) {
        const authSecret = process.env.AUTH_SECRET;
        if (!authSecret) {
          throw new Error("AUTH_SECRET is not configured");
        }

        const authExpires = process.env.AUTH_EXPIRES;
        const signOptions: SignOptions = {};
        if (authExpires) {
          signOptions.expiresIn = authExpires as SignOptions["expiresIn"];
        }

        userToJson.jwt = jwt.sign(
          { id_user: userToJson.id, role: userToJson.role },
          authSecret,
          signOptions,
        );
        delete userToJson.password;
        return userToJson;
      }
    }
  }
};

const loginRepository = async (usernPass: loginRequest) => {
  const { username } = usernPass;
  const getUsr = await models.User.findOne({
    where: {
      username: username,
    },
    attributes: [
      "id",
      "name",
      "surname",
      "role",
      "phoneNumber",
      "subscribed",
      "Bio",
      "password",
      "email",
    ],
  });
  return getUsr;
};

export {
  addUser,
  changePassword,
  deleteUser,
  emailExist,
  getAllUser,
  getUserById,
  getUserByIdWithPosts,
  login,
  updateUser,
  userExist
};

