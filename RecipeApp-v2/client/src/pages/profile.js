import React, { useEffect, useState } from "react";
import { useGetUserID } from "../hooks/useGetUserID";
import { useNavigate } from "react-router-dom";
import { useCookies } from "react-cookie";
import axios from "axios";

const API_URL = "http://localhost:3001";

export const Profile = () => {
  const [myRecipes, setMyRecipes] = useState([]);
  const [savedCount, setSavedCount] = useState(0);
  const userID = useGetUserID();
  const [cookies] = useCookies(["access_token"]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userID) {
      alert("Please login to view profile!");
      navigate("/auth");
      return;
    }
    fetchMyRecipes();
    fetchSavedCount();
  }, []);

  const fetchMyRecipes = async () => {
    try {
      const response = await axios.get(`${API_URL}/recipes/myRecipes/${userID}`);
      setMyRecipes(response.data.recipes || []);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchSavedCount = async () => {
    try {
      const response = await axios.get(`${API_URL}/recipes/savedRecipes/ids/${userID}`);
      setSavedCount(response.data.savedRecipes?.length || 0);
    } catch (err) {
      console.log(err);
    }
  };

  const deleteRecipe = async (recipeID) => {
    if (!window.confirm("Are you sure you want to delete this recipe?")) return;
    try {
      await axios.delete(`${API_URL}/recipes/${recipeID}`, {
        headers: { authorization: cookies.access_token },
      });
      setMyRecipes((prev) => prev.filter((r) => r._id !== recipeID));
      alert("Recipe deleted!");
    } catch (err) {
      console.log(err);
      alert("Failed to delete recipe.");
    }
  };

  return (
    <div style={{ padding: "30px", maxWidth: "900px", margin: "0 auto" }}>
      {/* Profile Header */}
      <div style={{
        background: "white",
        borderRadius: "16px",
        padding: "30px",
        display: "flex",
        alignItems: "center",
        gap: "24px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
        marginBottom: "30px"
      }}>
        {/* Avatar */}
        <div style={{
          width: "80px", height: "80px",
          borderRadius: "50%",
          background: "#e44d26",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "36px", color: "white", fontWeight: "bold"
        }}>
          👤
        </div>
        <div>
          <h2 style={{ margin: 0, color: "#222" }}>My Profile</h2>
          <p style={{ margin: "6px 0 0", color: "#888" }}>Welcome back, Chef! 🍳</p>
        </div>

        {/* Stats */}
        <div style={{ marginLeft: "auto", display: "flex", gap: "20px" }}>
          <div style={{
            textAlign: "center", background: "#fff5f2",
            padding: "16px 24px", borderRadius: "12px", border: "1px solid #ffd5c8"
          }}>
            <div style={{ fontSize: "28px", fontWeight: "bold", color: "#e44d26" }}>
              {myRecipes.length}
            </div>
            <div style={{ fontSize: "13px", color: "#888" }}>My Recipes</div>
          </div>
          <div style={{
            textAlign: "center", background: "#f0fff4",
            padding: "16px 24px", borderRadius: "12px", border: "1px solid #b7ebc8"
          }}>
            <div style={{ fontSize: "28px", fontWeight: "bold", color: "#4caf50" }}>
              {savedCount}
            </div>
            <div style={{ fontSize: "13px", color: "#888" }}>Saved</div>
          </div>
        </div>
      </div>

      {/* My Recipes Section */}
      <h2 style={{ color: "#e44d26", marginBottom: "16px" }}>🍽️ My Created Recipes</h2>

      {myRecipes.length === 0 ? (
        <div style={{
          textAlign: "center", padding: "40px",
          background: "white", borderRadius: "12px",
          color: "#888", boxShadow: "0 2px 12px rgba(0,0,0,0.08)"
        }}>
          <p style={{ fontSize: "18px" }}>You haven't created any recipes yet!</p>
          <button
            onClick={() => navigate("/create-recipe")}
            style={{
              background: "#e44d26", color: "white",
              border: "none", padding: "12px 24px",
              borderRadius: "8px", fontSize: "16px",
              cursor: "pointer", marginTop: "10px"
            }}
          >
            + Create Your First Recipe
          </button>
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "20px"
        }}>
          {myRecipes.map((recipe) => (
            <div key={recipe._id} style={{
              background: "white", borderRadius: "12px",
              overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.08)"
            }}>
              {recipe.imageUrl && (
                <img
                  src={recipe.imageUrl}
                  alt={recipe.name}
                  style={{ width: "100%", height: "180px", objectFit: "cover", margin: 0, borderRadius: 0 }}
                />
              )}
              <div style={{ padding: "16px" }}>
                <h3 style={{ margin: "0 0 8px", color: "#222" }}>{recipe.name}</h3>
                <p style={{ fontSize: "13px", color: "#888", margin: "0 0 6px" }}>
                  ⏱️ {recipe.cookingTime} minutes
                </p>
                <p style={{ fontSize: "13px", color: "#555", margin: "0 0 12px" }}>
                  🥘 {recipe.ingredients.slice(0, 3).join(", ")}
                  {recipe.ingredients.length > 3 ? "..." : ""}
                </p>
                <button
                  onClick={() => deleteRecipe(recipe._id)}
                  style={{
                    background: "#ff4d4d", color: "white",
                    border: "none", padding: "8px 16px",
                    borderRadius: "8px", cursor: "pointer",
                    fontSize: "13px", width: "100%"
                  }}
                >
                  🗑️ Delete Recipe
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
