let allRecipes = [];
let displayedCount = 0;
const recipesPerPage = 4;
let currentFilter = "all";

const vegKeywords = ["paneer", "potato", "aloo", "mushroom", "tofu", "spinach", "chickpea", "dal", "vegetable"];
const nonVegKeywords = ["chicken", "mutton", "egg", "beef", "pork", "fish", "lamb", "turkey"];

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("search-form");
  const input = document.getElementById("search-input");
  const container = document.getElementById("recipe-container");
  const loadMoreBtn = document.getElementById("load-more-btn");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const query = input.value.trim();
    if (query) {
      fetchRecipes(query);
    }
  });

  loadMoreBtn.addEventListener("click", () => {
    displayRecipes();
  });

  window.filterCategory = function (type) {
    currentFilter = type;
    displayedCount = 0;
    container.innerHTML = "";
    displayRecipes();
  };

  function fetchRecipes(meal) {
    fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${meal}`)
      .then((res) => res.json())
      .then((data) => {
        allRecipes = data.meals || [];
        displayedCount = 0;
        container.innerHTML = "";

        if (!allRecipes || allRecipes.length === 0) {
          container.innerHTML = `<p class="text-danger text-center">No recipes found for "${meal}"</p>`;
          loadMoreBtn.style.display = "none";
          return;
        }

        displayRecipes();
      })
      .catch((err) => {
        console.error("Error fetching recipe:", err);
        container.innerHTML = `<p class="text-danger">An error occurred. Please try again later.</p>`;
      });
  }

  function isVegMeal(meal) {
    const lowerName = meal.strMeal.toLowerCase();
    return vegKeywords.some(keyword => lowerName.includes(keyword));
  }

  function isNonVegMeal(meal) {
    const lowerName = meal.strMeal.toLowerCase();
    return nonVegKeywords.some(keyword => lowerName.includes(keyword));
  }

  function filterRecipesByCategory() {
    if (currentFilter === "veg") {
      return allRecipes.filter(isVegMeal);
    } else if (currentFilter === "nonveg") {
      return allRecipes.filter(isNonVegMeal);
    }
    return allRecipes;
  }

  function displayRecipes() {
    const container = document.getElementById("recipe-container");
    const loadMoreBtn = document.getElementById("load-more-btn");

    const filteredRecipes = filterRecipesByCategory();
    const nextBatch = filteredRecipes.slice(displayedCount, displayedCount + recipesPerPage);

    nextBatch.forEach((meal, index) => {
      const shortInstructions = meal.strInstructions.substring(0, 150);
      const fullInstructions = meal.strInstructions;

      const card = document.createElement("div");
      card.className = "card mb-4";
      card.innerHTML = `
        <div class="row g-0">
          <div class="col-md-4">
            <img src="${meal.strMealThumb}" class="img-fluid rounded-start" alt="${meal.strMeal}">
          </div>
          <div class="col-md-8">
            <div class="card-body">
              <h5 class="card-title">${meal.strMeal}</h5>
              <p class="card-text" id="instructions-${displayedCount + index}">
                ${shortInstructions}...
              </p>
              <button class="btn btn-link p-0" id="toggle-btn-${displayedCount + index}">Read More</button>
              <br/>
              <a href="${meal.strYoutube}" target="_blank" class="btn btn-primary mt-2">Watch Recipe</a>
            </div>
          </div>
        </div>
      `;
      container.appendChild(card);

      const toggleBtn = document.getElementById(`toggle-btn-${displayedCount + index}`);
      const instructionPara = document.getElementById(`instructions-${displayedCount + index}`);
      let expanded = false;

      toggleBtn.addEventListener("click", () => {
        expanded = !expanded;
        instructionPara.innerText = expanded ? fullInstructions : `${shortInstructions}...`;
        toggleBtn.innerText = expanded ? "Read Less" : "Read More";
      });
    });

    displayedCount += nextBatch.length;

    if (displayedCount < filteredRecipes.length) {
      loadMoreBtn.style.display = "inline-block";
    } else {
      loadMoreBtn.style.display = "none";
    }
  }
});
