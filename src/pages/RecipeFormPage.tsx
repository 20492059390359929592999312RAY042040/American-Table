import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { US_STATES } from '../data/states';
import { PHOTOS } from '../data/stateRecipes/types';
import { parseFractionInput } from '../lib/units';
import { isValidSafeUrl } from '../lib/validation';
import { formatUserFacingError } from '../lib/firebase';
import {
  createRecipe,
  getRecipeById,
  updateRecipe,
  uploadImageFile,
} from '../services/firestoreService';
import {
  CULINARY_REGIONS,
  GROCERY_DEPARTMENTS,
  RECIPE_CATEGORIES,
  type Difficulty,
  type GroceryDepartment,
} from '../types/models';

interface DraftIngredient {
  rawQuantity: string;
  unit: string;
  name: string;
  department: GroceryDepartment;
}

const KITCHEN_GALLERY = [
  { label: 'Pot Roast Table', url: PHOTOS.hero },
  { label: 'Skillet Cornbread', url: PHOTOS.cornbread },
  { label: 'Clam Chowder', url: PHOTOS.chowder },
  { label: 'Gumbo', url: PHOTOS.gumbo },
  { label: 'Lattice Apple Pie', url: PHOTOS.applePie },
  { label: 'Smoked Brisket', url: PHOTOS.brisket },
  { label: 'Crab Cakes', url: PHOTOS.crabCakes },
  { label: 'Key Lime Pie', url: PHOTOS.keyLime },
  { label: 'Shrimp & Grits', url: PHOTOS.shrimpGrits },
  { label: 'Cedar-Plank Salmon', url: PHOTOS.salmon },
  { label: 'Green Chile Stew', url: PHOTOS.greenChile },
  { label: 'Blueberry Pancakes', url: PHOTOS.pancakes },
];

export function RecipeFormPage() {
  const { recipeId } = useParams<{ recipeId: string }>();
  const [searchParams] = useSearchParams();
  const isEditing = Boolean(recipeId);
  const navigate = useNavigate();
  const { user, profile, isAdmin } = useAuth();
  const { showToast } = useToast();

  const initialStateSlug = searchParams.get('state') || '';
  const initialStateDef = US_STATES.find((s) => s.slug === initialStateSlug);

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [story, setStory] = useState('');
  const [category, setCategory] = useState<string>(RECIPE_CATEGORIES[2]);
  const [region, setRegion] = useState<string>(initialStateDef?.region || CULINARY_REGIONS[0]);
  const [selectedState, setSelectedState] = useState<string>(initialStateSlug);
  const [prepTimeMinutes, setPrepTimeMinutes] = useState(15);
  const [cookTimeMinutes, setCookTimeMinutes] = useState(30);
  const [servings, setServings] = useState(4);
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [imageUrl, setImageUrl] = useState('');
  const [historicalBasis, setHistoricalBasis] = useState('');
  const [ingredients, setIngredients] = useState<DraftIngredient[]>([
    { rawQuantity: '1', unit: 'cup', name: '', department: 'Pantry' },
  ]);
  const [steps, setSteps] = useState<string[]>(['']);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isEditing || !recipeId) return;
    getRecipeById(recipeId)
      .then((docData) => {
        if (!docData) {
          showToast('Recipe not found.', 'error');
          navigate('/recipes');
          return;
        }
        if (user && docData.authorId !== user.uid && !isAdmin) {
          showToast('You can only edit your own submitted recipes.', 'error');
          navigate(`/recipes/${recipeId}`);
          return;
        }
        setTitle(docData.title);
        setSummary(docData.summary);
        setStory(docData.story || '');
        setCategory(docData.category);
        setRegion(docData.region);
        setSelectedState(docData.states?.[0] || '');
        setPrepTimeMinutes(docData.prepTimeMinutes);
        setCookTimeMinutes(docData.cookTimeMinutes);
        setServings(docData.servings);
        setDifficulty(docData.difficulty);
        setImageUrl(docData.imageUrl || '');
        setHistoricalBasis(docData.historicalBasis || '');
        setIngredients(
          docData.ingredients.map((i) => ({
            rawQuantity: i.rawQuantity,
            unit: i.unit,
            name: i.name,
            department: i.department,
          })),
        );
        setSteps(docData.instructions.length ? docData.instructions : ['']);
      })
      .catch((err) => showToast(formatUserFacingError(err), 'error'));
  }, [isEditing, recipeId, user, isAdmin, navigate, showToast]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadImageFile(file, `recipes/${user?.uid || 'anon'}`);
      setImageUrl(url);
      showToast('Image uploaded.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const cleanIngredients = ingredients
      .map((i) => ({
        rawQuantity: i.rawQuantity.trim(),
        quantity: parseFractionInput(i.rawQuantity),
        unit: i.unit.trim(),
        name: i.name.trim(),
        department: i.department,
      }))
      .filter((i) => i.name.length > 0);
    const cleanSteps = steps.map((s) => s.trim()).filter(Boolean);

    if (cleanIngredients.length === 0 || cleanSteps.length === 0) {
      showToast('Please include at least one ingredient and one instruction step.', 'error');
      return;
    }
    if (imageUrl && !isValidSafeUrl(imageUrl)) {
      showToast('Please provide a valid HTTPS image URL.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        summary: summary.trim(),
        story: story.trim(),
        category,
        region,
        states: selectedState ? [selectedState] : [],
        imageUrl: imageUrl.trim(),
        prepTimeMinutes: Number(prepTimeMinutes) || 0,
        cookTimeMinutes: Number(cookTimeMinutes) || 0,
        servings: Math.max(1, Number(servings) || 4),
        difficulty,
        ingredients: cleanIngredients,
        instructions: cleanSteps,
        historicalBasis: historicalBasis.trim(),
        status: 'published' as const,
      };
      if (isEditing && recipeId) {
        await updateRecipe(recipeId, payload);
        showToast('Recipe updated.', 'success');
        navigate(`/recipes/${recipeId}`);
      } else {
        const newId = await createRecipe(
          {
            uid: user.uid,
            displayName: profile?.displayName || user.displayName || 'Home Cook',
            photoURL: profile?.photoURL || user.photoURL || '',
          },
          payload,
          isAdmin,
        );
        showToast('Recipe published to American Table.', 'success');
        navigate(`/recipes/${newId}`);
      }
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-10 w-full">
      <Link
        to="/recipes"
        className="inline-flex items-center gap-1.5 text-sm text-[#534D45] hover:text-[#0F4C54] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Recipes
      </Link>

      <div className="pb-6 border-b border-[#DCD3C4] mb-8">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
          Community Cookbook
        </p>
        <h1 className="font-serif text-4xl text-[#1E1B18]">
          {isEditing ? 'Edit Recipe' : 'Submit a Recipe'}
        </h1>
        <p className="text-sm text-[#534D45] mt-2">
          Share a family classic or regional favorite. Published recipes appear in the main catalog
          and on matching state pages.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <section className="bg-white border border-[#DCD3C4] p-6 space-y-5">
          <div>
            <label className="block text-xs font-medium text-[#534D45] mb-1">Recipe Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Grandmother’s Cast-Iron Blackberry Cobbler"
              className="w-full px-3 py-2.5 border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#534D45] mb-1">
              Short Summary (1–2 sentences)
            </label>
            <textarea
              rows={2}
              required
              minLength={10}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What makes this dish memorable on the table?"
              className="w-full p-3 border border-[#DCD3C4] focus:border-[#0F4C54] focus:outline-none text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Chapter</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#DCD3C4] text-sm"
              >
                {RECIPE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Region</label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#DCD3C4] text-sm"
              >
                {CULINARY_REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">State (optional)</label>
              <select
                value={selectedState}
                onChange={(e) => {
                  const slug = e.target.value;
                  setSelectedState(slug);
                  const found = US_STATES.find((s) => s.slug === slug);
                  if (found) setRegion(found.region);
                }}
                className="w-full px-3 py-2.5 border border-[#DCD3C4] text-sm"
              >
                <option value="">General / Multi-state</option>
                {US_STATES.map((s) => (
                  <option key={s.slug} value={s.slug}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Prep (min)</label>
              <input
                type="number"
                min={0}
                value={prepTimeMinutes}
                onChange={(e) => setPrepTimeMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Cook (min)</label>
              <input
                type="number"
                min={0}
                value={cookTimeMinutes}
                onChange={(e) => setCookTimeMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Servings</label>
              <input
                type="number"
                min={1}
                max={100}
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
              >
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Challenging">Challenging</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#534D45] mb-1">
              Photograph URL (optional)
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://... or select a kitchen plate below"
              className="w-full px-3 py-2 border border-[#DCD3C4] text-sm mb-2"
            />
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-1.5 text-[#0F4C54] cursor-pointer hover:underline">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? 'Uploading...' : 'Upload file (requires Storage)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f);
                  }}
                />
              </label>
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) setImageUrl(e.target.value);
                }}
                className="px-2 py-1 border border-[#DCD3C4] text-xs bg-[#FAF7F1]"
              >
                <option value="">Choose a kitchen plate...</option>
                {KITCHEN_GALLERY.map((g) => (
                  <option key={g.url} value={g.url}>{g.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#534D45] mb-1">
              Regional Background / Note (optional)
            </label>
            <input
              type="text"
              value={historicalBasis}
              onChange={(e) => setHistoricalBasis(e.target.value)}
              placeholder="Share honest origin context or family tradition..."
              className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
            />
          </div>
        </section>

        {/* Ingredients */}
        <section className="bg-white border border-[#DCD3C4] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#1E1B18]">Ingredients</h2>
            <button
              type="button"
              onClick={() =>
                setIngredients((prev) => [
                  ...prev,
                  { rawQuantity: '', unit: '', name: '', department: 'Pantry' },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F4C54] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Row
            </button>
          </div>

          <div className="space-y-2.5">
            {ingredients.map((ing, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={ing.rawQuantity}
                  onChange={(e) => {
                    const next = [...ingredients];
                    next[idx] = { ...next[idx], rawQuantity: e.target.value };
                    setIngredients(next);
                  }}
                  placeholder="Qty"
                  className="col-span-2 px-2.5 py-2 border border-[#DCD3C4] text-sm"
                />
                <input
                  type="text"
                  value={ing.unit}
                  onChange={(e) => {
                    const next = [...ingredients];
                    next[idx] = { ...next[idx], unit: e.target.value };
                    setIngredients(next);
                  }}
                  placeholder="Unit"
                  className="col-span-2 px-2.5 py-2 border border-[#DCD3C4] text-sm"
                />
                <input
                  type="text"
                  value={ing.name}
                  onChange={(e) => {
                    const next = [...ingredients];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setIngredients(next);
                  }}
                  placeholder="Ingredient name"
                  className="col-span-4 px-2.5 py-2 border border-[#DCD3C4] text-sm"
                />
                <select
                  value={ing.department}
                  onChange={(e) => {
                    const next = [...ingredients];
                    next[idx] = { ...next[idx], department: e.target.value as GroceryDepartment };
                    setIngredients(next);
                  }}
                  className="col-span-3 px-2 py-2 border border-[#DCD3C4] text-xs"
                >
                  {GROCERY_DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setIngredients((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev))
                  }
                  aria-label="Remove ingredient"
                  className="col-span-1 flex justify-center text-[#716A61] hover:text-[#9B2C2C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Steps */}
        <section className="bg-white border border-[#DCD3C4] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#1E1B18]">Steps</h2>
            <button
              type="button"
              onClick={() => setSteps((prev) => [...prev, ''])}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F4C54] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Step
            </button>
          </div>
          <div className="space-y-3">
            {steps.map((step, idx) => (
              <div key={idx} className="grid grid-cols-[2rem_1fr_2rem] gap-2 items-start">
                <span className="font-mono text-xs text-[#0F4C54] pt-2.5 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <textarea
                  rows={2}
                  value={step}
                  onChange={(e) => {
                    const next = [...steps];
                    next[idx] = e.target.value;
                    setSteps(next);
                  }}
                  placeholder={`Step ${idx + 1}...`}
                  className="w-full p-2.5 border border-[#DCD3C4] text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSteps((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev))
                  }
                  aria-label="Remove step"
                  className="pt-2.5 flex justify-center text-[#716A61] hover:text-[#9B2C2C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="flex justify-end gap-3">
          <Link to="/recipes" className="px-5 py-2.5 text-sm text-[#534D45] hover:text-[#1E1B18]">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-7 py-2.5 bg-[#0F4C54] text-white text-sm font-medium hover:bg-[#0A363C] disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Recipe'}
          </button>
        </div>
      </form>
    </div>
  );
}
