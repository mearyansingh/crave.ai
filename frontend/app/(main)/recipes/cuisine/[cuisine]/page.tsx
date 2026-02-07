'use client'

import { fetchMealsByArea } from '@/actions/mealdb.actions';
import RecipeGrid from '@/components/RecipeGrid';
import { useParams } from 'next/navigation';
import React from 'react'

// type Props = {}

function CuisineRecipesPage() {
  const params = useParams();
  const cuisine = params.cuisine as string;

  console.log(cuisine, "cuisine")
  return (
    <RecipeGrid
      type="cuisine"
      value={cuisine}
      fetchAction={fetchMealsByArea}
      backLink="/dashboard"
    />
  )
}

export default CuisineRecipesPage