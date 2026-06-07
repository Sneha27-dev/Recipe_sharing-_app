import React, { useEffect, useState } from "react";
import { useGetUserID } from "../hooks/useGetUserID";
import { useCookies } from "react-cookie";
import axios from "axios";

const API_URL = "http://localhost:3001";

export const Home = () => {
  const [recipes, setRecipes] = useState([]);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [cookies] = useCookies(["access_token"]);
  const userID = useGetUserID();

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const response = await axios.get(`${API_URL}/recipes`);
        setRecipes(response.data);
      } catch (err) {
        console.log(err);
      }
    };

    const fetchSavedRecipes = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/recipes/savedRecipes/ids/${userID}`
        );
        setSavedRecipes(response.data.savedRecipes || []);
      } catch (err) {
        console.log(err);
      }
    };

    fetchRecipes();
    if (userID) fetchSavedRecipes();
  }, []);

  const saveRecipe = async (recipeID) => {
    // BUG FIX: must be logged in to save
    if (!cookies.access_token) {
      alert("Please login to save recipes!");
      return;
    }
    try {
      const response = await axios.put(`${API_URL}/recipes`, {
        recipeID,
        userID,
      });
      setSavedRecipes(response.data.savedRecipes);
    } catch (err) {
      console.log(err);
    }
  };

  // BUG FIX: compare as strings since MongoDB returns ObjectIds
  const isRecipeSaved = (id) =>
    savedRecipes && savedRecipes.some((savedId) => savedId.toString() === id.toString());

  return (
    <div>
      <h1>🍽️ All Recipes</h1>
      {recipes.length === 0 && (
        <p style={{ textAlign: "center", color: "#888" }}>
          No recipes yet! Create one to get started.
        </p>
      )}
      <ul>
        {recipes.map((recipe) => (
          <li key={recipe._id}>
            <div>
              <h2>{recipe.name}</h2>
              {/* BUG FIX: only show Save button if logged in */}
              {userID && (
                <button
                  onClick={() => saveRecipe(recipe._id)}
                  disabled={isRecipeSaved(recipe._id)}
                >
                  {isRecipeSaved(recipe._id) ? "✅ Saved" : "🔖 Save"}
                </button>
              )}
            </div>
            <div>
              <strong>Ingredients:</strong>
              <ul style={{ paddingLeft: "20px" }}>
                {recipe.ingredients.map((ing, i) => (
                  <li key={i}>{ing}</li>
                ))}
              </ul>
            </div>
            <div className="instructions">
              <strong>Instructions:</strong>
              <p>{recipe.instructions}</p>
            </div>
            {recipe.imageUrl && (
              <img src={recipe.imageUrl} alt={recipe.name} />
            )}
            <p>⏱️ Cooking Time: {recipe.cookingTime} minutes</p>
          </li>
        ))}
      </ul>
    </div>
  );
};
