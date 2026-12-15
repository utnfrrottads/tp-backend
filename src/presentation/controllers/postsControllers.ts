import { NextFunction, Request, Response } from "express";
import { Op } from "sequelize";
import { MessageResponse } from "../../auth/responses/Message.response";
import { IdParams } from "../../contracts/common/id_param";
import { addPostsRequest } from "../../contracts/requests/posts/addPosts.request";
import { updatePostsRequest } from "../../contracts/requests/posts/updatePosts.request";
import { ErrorHelper } from "../../core/helpers/error.helper";
import * as models from "../../models/index";
const Sequelize = require("sequelize");
const cloudinary = require("cloudinary").v2;
const nodemailer = require("nodemailer");
require("dotenv").config({ path: `.env.${process.env.ENV}` });

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.USER_EMAIL,
    pass: process.env.PASS_EMAIL,
  },
});

const getPostsById = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const PostsID = req.params.id;
    const response = await models.Posts.findByPk(PostsID);
    if (response != null) {
      return res.status(200).json(MessageResponse.Ok(response));
    } else {
      return res.status(404).json({ msg: `Posts not found.`, error: true });
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getAllPosts = async (req: Request, res: Response<MessageResponse<unknown>>) => {
  const autorId = req.query.autorId;
  const categoryId = req.query.categoryId;
  const keyWord = req.query.title;
  const provinceId = req.query.provinceId;

  const conditions = [{}];
  if (categoryId != null) {
    conditions.push({ categoryId: categoryId });
  }
  if (provinceId != null) {
    conditions.push({ provinceId: provinceId });
  }
  if (autorId != null) {
    conditions.push({ userId: autorId });
  }
  if (keyWord != null || keyWord == "") {
    conditions.push({ title: { [Op.substring]: keyWord } });
  }
  try {
    const response = await models.Posts.findAll({
      where: conditions,
      include: [
        {
          model: models.User,
        },
        {
          model: models.Categories,
        },
        {
          model: models.Provinces,
        },
      ],
      paranoid: false,
    });
    return res.status(200).json(MessageResponse.Ok(response));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const addPosts = async (req: Request<{},{},addPostsRequest>, res: Response<MessageResponse<unknown>>, next: NextFunction) => {
  const post = req.body;
  post.clicks = 0;
  post.postDate = Sequelize.cast(new Date(), "datetime");
  const img = (req as any).files["myImage"][0];
  let postCreated: any = null;
  try {
    if (img) {
      const options = {
        use_filename: false,
        unique_filename: false,
        overwrite: true,
      };
      const result = await cloudinary.uploader.upload(img.path, options);
      post.path_img =
        "https://res.cloudinary.com/clawgames/image/upload/w_1000,ar_16:9,c_fill/" +
        result.public_id;
    }
    postCreated = await models.Posts.create(post);
    return res.status(201).send(postCreated);
  } catch (error) {
    return next(error);
  } finally {
    if (postCreated) {
      const subscribedUsers = await models.User.findAll({
        where: { subscribed: true },
      });
      subscribedUsers.forEach((user: any) => {
        const mailOptions: any = {
          from: "Remitente",
          to: `${user.getDataValue("email")}`,
          subject: `Primicia: ${postCreated.getDataValue("title")}`,
          html: `<!DOCTYPE html>
            <html lang="en">
            <head>
              <meta charset="UTF-8" />
              <meta http-equiv="X-UA-Compatible" />
              <title>Noticia</title>
              <style>
                .fit-picture{
                  width:100%;
                }
              </style>
            <div class="" style="width:50%">
            <img src="${postCreated.getDataValue("path_img")}" class="fit-picture">
            <div class="card-body px-4">
            <h4 class="card-title">Titulo ${postCreated.getDataValue("title")}</h4>
            <p class="card-text">${postCreated.getDataValue("body")}
            </p>
              <div class="row">
                  <div class="col ">
                    <a href="https://tp-frontend.vercel.app/PostAuthor/${postCreated.getDataValue("id")}" class="btn btn-primary text-white " >Leer más</a>
                  </div>
               </div>
              </div>
            </div>
            </body>
          </html>`,
        };
        transporter.sendMail(mailOptions, (err: any, info: any) => {
          if (err) {
            console.log("error");
          }
        });
      });
    }
  }
};

const updatePosts = async (req: Request<IdParams,{},updatePostsRequest>, res: Response<MessageResponse<unknown>>) => {
  try {
    const PostsID = req.params.id;
    const Posts = await models.Posts.findByPk(PostsID);
    let img;
    if ((req as any).files["myImage"] !== undefined) {
       img = (req as any).files["myImage"][0];
    }
    if (Posts) {
      if (img) {
        const options = {
          use_filename: false,
          unique_filename: false,
          overwrite: true,
        };
        const result = await cloudinary.uploader.upload(img.path, options);
        const cdnImgPath =
          "https://res.cloudinary.com/clawgames/image/upload/w_1000,ar_16:9,c_fill/" +
          result.public_id;
        Posts.set({
          path_img: cdnImgPath,
        });
      }
      Posts.set({
        categoryId: req.body.categoryId,
        provinceId: req.body.provinceId,
        title: req.body.title,
        body: req.body.body,
      });
      await Posts.save();
      res.status(200).json(MessageResponse.Ok(Posts));
    } else {
      res
        .status(404)
        .json(MessageResponse.Error("Post not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const deletePosts = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const PostsID = req.params.id;
    const Posts = await models.Posts.findByPk(PostsID);
    if (Posts) {
      await Posts.destroy();
         res.status(200).json(MessageResponse.Ok(Posts))
    } else {
      res.status(404).json(MessageResponse.Error("Post not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getPostsByIdWithAuthor = async (req: Request<IdParams>, res: Response<MessageResponse<unknown>>) => {
  try {
    const PostsID = req.params.id;
    const response: any = await models.Posts.findByPk(PostsID, {
      include: [
        {
          model: models.User,
        },
        {
          model: models.Categories,
        },
        {
          model: models.Provinces,
        },
      ],
      paranoid: false,
    });
    if (response) {
      response.clicks += 1;
      response.save();
    }
    if (response != null) {
      return res.status(200).json(MessageResponse.Ok(response));
    } else {
      return res.status(404).json(MessageResponse.Error("Post not found"));
    }
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

const getMostClickedPosts = async (req: Request, res: Response<MessageResponse<unknown>>) => {
  try {
    const numWeeks = 54;
    const now = new Date();
    const minusWeek = new Date(
      new Date().setDate(new Date().getDate() - 7 * numWeeks),
    );

    const response = await models.Posts.findAll({
      order: [["clicks", "DESC"]],
      where: {
        postDate: {
          [Op.gt]: Sequelize.cast(minusWeek, "datetime"),
          [Op.lt]: Sequelize.cast(now, "datetime"),
        },
      },
    });
    return res.status(200).json(MessageResponse.Ok(response));
  } catch (error) {
    return res.status(500).json(ErrorHelper.Handle(error));
  }
};

export {
  addPosts,
  deletePosts,
  getAllPosts,
  getMostClickedPosts,
  getPostsById,
  getPostsByIdWithAuthor,
  updatePosts
};

