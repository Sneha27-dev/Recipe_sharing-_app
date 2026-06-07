import express from "express";
import mongoose from "mongoose";
import { RecipesModel } from "../models/Recipes.js";
import { UserModel } from "../models/Users.js";
import { verifyToken } from "./user.js";

const router = express.Router();

router.get("/savedRecipes/ids/:userId", async (req, res) => {
  try {
    const user = await UserModel.findById(req.params.userId);
    res.status(200).json({ savedRecipes: user?.savedRecipes || [] });
  } catch (err) {
    res.status(500).json(err);
  }
});

router.get("/savedRecipes/:userId", async (req, res) => {
  try {
    const user = await UserModel.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    const savedRecipes = await RecipesModel.find({
      _id: { $in: user.savedRecipes },
    });
    res.status(200).json({ savedRecipes });
  } catch (err) {
    res.status(500).json(err);
  }
});

// NEW: get recipes created by a specific user
router.get("/myRecipes/:userId", async (req, res) => {
  try {
    const recipes = await RecipesModel.find({ userOwner: req.params.userId });
    res.status(200).json({ recipes });
  } catch (err) {
    res.status(500).json(err);
  }
});

router.get("/", async (req, res) => {
  try {
    const result = await RecipesModel.find({});
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json(err);
  }
});

router.post("/", verifyToken, async (req, res) => {
  const recipe = new RecipesModel({
    _id: new mongoose.Types.ObjectId(),
    name: req.body.name,
    ingredients: req.body.ingredients,
    instructions: req.body.instructions,
    imageUrl: req.body.imageUrl,
    cookingTime: req.body.cookingTime,
    userOwner: req.body.userOwner,
  });
  try {
    const result = await recipe.save();
    res.status(201).json({ createdRecipe: result });
  } catch (err) {
    res.status(500).json(err);
  }
});

// Save a recipe
router.put("/", async (req, res) => {
  try {
    const user = await UserModel.findById(req.body.userID);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.savedRecipes.includes(req.body.recipeID)) {
      return res.status(400).json({ message: "Recipe already saved" });
    }
    user.savedRecipes.push(req.body.recipeID);
    await user.save();
    res.status(201).json({ savedRecipes: user.savedRecipes });
  } catch (err) {
    res.status(500).json(err);
  }
});

// NEW: Unsave a recipe
router.put("/unsave", async (req, res) => {
  try {
    const user = await UserModel.findById(req.body.userID);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.savedRecipes = user.savedRecipes.filter(
      (id) => id.toString() !== req.body.recipeID.toString()
    );
    await user.save();
    res.status(200).json({ savedRecipes: user.savedRecipes });
  } catch (err) {
    res.status(500).json(err);
  }
});

// NEW: Delete a recipe
router.delete("/:recipeId", verifyToken, async (req, res) => {
  try {
    await RecipesModel.findByIdAndDelete(req.params.recipeId);
    res.status(200).json({ message: "Recipe deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
});

router.get("/:recipeId", async (req, res) => {
  try {
    const result = await RecipesModel.findById(req.params.recipeId);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json(err);
  }
});

export { router as recipesRouter };
