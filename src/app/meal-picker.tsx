"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { MealOption } from "../server/meals.ts";
import { getMealOptionsAction, setFoodAction } from "./actions.ts";
import { foodGroups } from "./foods.ts";

const listedFoods = new Set(foodGroups.flatMap((group) => group.foods));

export function MealPicker({ savedFoods }: { savedFoods: string[] }) {
  const [checked, setChecked] = useState(() => new Set(savedFoods));
  // Foods this person added. They stay on screen when unchecked, until the page reloads.
  const [ownFoods, setOwnFoods] = useState(() => savedFoods.filter((f) => !listedFoods.has(f)));
  const [meals, setMeals] = useState<MealOption[]>();
  const [message, setMessage] = useState("");
  const [isThinking, startThinking] = useTransition();

  function show(food: string, have: boolean) {
    setChecked((current) => {
      const next = new Set(current);
      if (have) next.add(food);
      else next.delete(food);
      return next;
    });
  }

  async function check(food: string, have: boolean) {
    setMessage("");
    show(food, have);
    try {
      if (await setFoodAction(food, have)) return;
      setMessage("That's 100 foods, the most it can hold. Uncheck one first.");
    } catch {
      setMessage("That didn't save. Reload the page and try again.");
    }
    show(food, !have);
  }

  function addOwnFood(typed: string) {
    const food = typed.trim().toLowerCase();
    if (!food) return;
    if (!listedFoods.has(food) && !ownFoods.includes(food)) setOwnFoods([...ownFoods, food]);
    void check(food, true);
  }

  function getMeals() {
    setMessage("");
    startThinking(async () => {
      try {
        const result = await getMealOptionsAction();
        if (!result.ok) setMessage(result.message);
        else if (result.value.length > 0) setMeals(result.value);
        else setMessage("That's not quite enough for a dinner. Check off a few more foods.");
      } catch {
        setMessage("That didn't work. Reload the page and try again.");
      }
    });
  }

  if (meals) {
    return (
      <MealList
        meals={meals}
        onBack={() => {
          setMeals(undefined);
        }}
      />
    );
  }

  const checklist = (foods: string[]) => (
    <div className="foods">
      {foods.map((food) => (
        <label key={food} className="food">
          <input
            type="checkbox"
            checked={checked.has(food)}
            onChange={(event) => void check(food, event.target.checked)}
          />
          <span>{food}</span>
        </label>
      ))}
    </div>
  );

  return (
    <>
      <h2>What’s in the house?</h2>
      {foodGroups.map((group) => (
        <fieldset key={group.name}>
          <legend>{group.name}</legend>
          {checklist(group.foods)}
        </fieldset>
      ))}
      <fieldset>
        <legend>Anything else</legend>
        <form
          className="add-food"
          // Not `action`: React would hold the new food back until earlier saves finish.
          onSubmit={(event) => {
            event.preventDefault();
            const typed = new FormData(event.currentTarget).get("food");
            event.currentTarget.reset();
            if (typeof typed === "string") addOwnFood(typed);
          }}
        >
          <input name="food" aria-label="Add a food" placeholder="Add a food" maxLength={40} />
          <button type="submit">Add</button>
        </form>
        {checklist(ownFoods)}
      </fieldset>
      <div className="bottom-bar">
        <p role="status">{message}</p>
        <button
          type="button"
          className="primary"
          disabled={isThinking || checked.size === 0}
          onClick={getMeals}
        >
          {isThinking ? "Thinking up dinner…" : "What can I make?"}
        </button>
      </div>
    </>
  );
}

function MealList({ meals, onBack }: { meals: MealOption[]; onBack: () => void }) {
  // The checklist these replace may be scrolled far down, so start at the top of the meals.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus();
  }, []);

  return (
    <>
      <h2 ref={heading} tabIndex={-1}>
        Dinner ideas
      </h2>
      <ul className="meals">
        {meals.map((meal) => (
          <li key={meal.name}>
            <h3>{meal.name}</h3>
            <p>{meal.description}</p>
            <p className="meal-facts">
              About {meal.minutes} minutes · {meal.mainIngredients.join(", ")}
            </p>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onBack}>
        Change foods
      </button>
    </>
  );
}
