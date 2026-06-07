import React, { useEffect, useState } from "react";
import { useGetUserID } from "../hooks/useGetUserID";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:3001";

export const SavedRecipes = () => {
  const [savedRecipes, setSavedRecipes] = useState([]);
  const userID = useGetUserID();
  const navigate = useNavigate();

  useEffect(() => {
    if (!userID) {
      alert("Please login to view saved recipes!");
      navigate("/auth");
      return;
    }
    fetchSavedRecipes();
  }, []);

  const fetchSavedRecipes = async () => {
    try {
      const response = await axios.get(`${API_URL}/recipes/savedRecipes/${userID}`);
      setSavedRecipes(response.data.savedRecipes || []);
    } catch (err) {
      console.log(err);
    }
  };

  const unsaveRecipe = async (recipeID) => {
    try {
      const response = await axios.put(`${API_URL}/recipes/unsave`, {
        recipeID,
        userID,
      });
      // update list immediately
      setSavedRecipes((prev) => prev.filter((r) => r._id.toString() !== recipeID.toString()));
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div>
      <h1>🔖 Saved Recipes</h1>
      {savedRecipes.length === 0 && (
        <p style={{ textAlign: "center", color: "#888" }}>
          No saved recipes yet! Go to Home and save some.
        </p>
      )}
      <ul>
        {savedRecipes.map((recipe) => (
          <li key={recipe._id}>
            <div>
              <h2>{recipe.name}</h2>
              <button
                onClick={() => unsaveRecipe(recipe._id)}
                style={{ background: "#ff4d4d" }}
              >
                ✕ Unsave
              </button>
            </div>
            <div>
              <strong>Ingredients:</strong>
              <ul style={{ paddingLeft: "20px" }}>
                {recipe.ingredients.map((ing, i) => (
                  <li key={i}>{ing}</li>
                ))}
              </ul>
            </div>
            <p>{recipe.instructions}</p>
            {recipe.imageUrl && <img src={recipe.imageUrl} alt={recipe.name} />}
            <p>⏱️ Cooking Time: {recipe.cookingTime} minutes</p>
          </li>
        ))}
      </ul>
    </div>
  );
};
