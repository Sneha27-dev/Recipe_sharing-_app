import React, { useState, useEffect } from "react";
import axios from "axios";
import { useGetUserID } from "../hooks/useGetUserID";
import { useNavigate } from "react-router-dom";
import { useCookies } from "react-cookie";

const API_URL = "http://localhost:3001";

export const CreateRecipe = () => {
  const userID = useGetUserID();
  const [cookies] = useCookies(["access_token"]);
  const navigate = useNavigate();

  // BUG FIX: redirect if not logged in
  useEffect(() => {
    if (!cookies.access_token) {
      alert("Please login to create recipes!");
      navigate("/auth");
    }
  }, []);

  const [recipe, setRecipe] = useState({
    name: "",
    ingredients: [""],
    instructions: "",
    imageUrl: "",
    cookingTime: 0,
    userOwner: userID,
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setRecipe({ ...recipe, [name]: value });
  };

  const handleIngredientChange = (event, index) => {
    const ingredients = [...recipe.ingredients];
    ingredients[index] = event.target.value;
    setRecipe({ ...recipe, ingredients });
  };

  const handleAddIngredient = () => {
    setRecipe({ ...recipe, ingredients: [...recipe.ingredients, ""] });
  };

  const handleRemoveIngredient = (index) => {
    const ingredients = recipe.ingredients.filter((_, i) => i !== index);
    setRecipe({ ...recipe, ingredients });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // BUG FIX: basic validation
    if (!recipe.name || !recipe.instructions || !recipe.imageUrl) {
      alert("Please fill in all required fields (Name, Instructions, Image URL)");
      return;
    }
    if (recipe.ingredients.some((i) => i.trim() === "")) {
      alert("Please fill in all ingredient fields or remove empty ones");
      return;
    }

    try {
      await axios.post(
        `${API_URL}/recipes`,
        { ...recipe },
        { headers: { authorization: cookies.access_token } }
      );
      alert("Recipe Created! 🎉");
      navigate("/");
    } catch (error) {
      console.error(error);
      alert("Failed to create recipe. Are you logged in?");
    }
  };

  return (
    <div className="create-recipe">
      <h2>Create Recipe</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Recipe Name *</label>
        <input
          type="text"
          id="name"
          name="name"
          placeholder="e.g. Butter Chicken"
          value={recipe.name}
          onChange={handleChange}
          required
        />

        <label>Ingredients *</label>
        {recipe.ingredients.map((ingredient, index) => (
          <div key={index} style={{ display: "flex", gap: "8px", marginBottom: "6px" }}>
            <input
              type="text"
              placeholder={`Ingredient ${index + 1}`}
              value={ingredient}
              onChange={(e) => handleIngredientChange(e, index)}
              style={{ flex: 1 }}
            />
            {recipe.ingredients.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemoveIngredient(index)}
                style={{ background: "#ff4d4d", color: "white", border: "none", borderRadius: "4px", padding: "4px 8px", cursor: "pointer" }}
              >
                ✕
              </button>
            )}
          </div>
        ))}
        <button type="button" onClick={handleAddIngredient}>
          + Add Ingredient
        </button>

        <label htmlFor="instructions">Instructions *</label>
        <textarea
          id="instructions"
          name="instructions"
          placeholder="Step by step instructions..."
          value={recipe.instructions}
          onChange={handleChange}
          rows={5}
          required
        />

        <label htmlFor="imageUrl">Image URL *</label>
        <input
          type="text"
          id="imageUrl"
          name="imageUrl"
          placeholder="https://example.com/image.jpg"
          value={recipe.imageUrl}
          onChange={handleChange}
          required
        />

        {/* BUG FIX: show image preview */}
        {recipe.imageUrl && (
          <img
            src={recipe.imageUrl}
            alt="Preview"
            style={{ width: "200px", marginTop: "8px", borderRadius: "8px" }}
            onError={(e) => e.target.style.display = "none"}
          />
        )}

        <label htmlFor="cookingTime">Cooking Time (minutes) *</label>
        <input
          type="number"
          id="cookingTime"
          name="cookingTime"
          min="1"
          value={recipe.cookingTime}
          onChange={handleChange}
          required
        />

        <button type="submit">🍳 Create Recipe</button>
      </form>
    </div>
  );
};
