'use client'

import { useParams } from 'next/navigation';
import { fetchMealsByCategory } from '@/actions/mealdb.actions';
import RecipeGrid from '@/components/RecipeGrid';

function CategoryRecipesPage() {

  const params = useParams();
  const category = params.category as string;

  // console.log(category, "category")

  return (
    <RecipeGrid
      type="category"
      value={category}
      fetchAction={fetchMealsByCategory}
      backLink="/dashboard"
    />
  )
}

export default CategoryRecipesPage