import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { US_STATES } from '../data/states';
import { formatUserFacingError } from '../lib/firebase';
import { isValidSafeUrl } from '../lib/validation';
import {
  listRecipesByAuthor,
  updateUserProfile,
  uploadImageFile,
} from '../services/firestoreService';
import type { MeasurementUnit, Recipe } from '../types/models';

export function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [bio, setBio] = useState('');
  const [homeState, setHomeState] = useState('');
  const [measurementUnit, setMeasurementUnit] = useState<MeasurementUnit>('imperial');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [myRecipes, setMyRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName || '');
    setPhotoURL(profile.photoURL || '');
    setBio(profile.bio || '');
    setHomeState(profile.homeState || '');
    setMeasurementUnit(profile.measurementUnit || 'imperial');
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    listRecipesByAuthor(user.uid)
      .then(setMyRecipes)
      .catch(() => {});
  }, [user]);

  const handleUploadAvatar = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadImageFile(file, `avatars/${user?.uid || 'anon'}`);
      setPhotoURL(url);
      showToast('Profile photo uploaded.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (photoURL && !isValidSafeUrl(photoURL)) {
      showToast('Please enter a valid HTTPS photo URL.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile(user.uid, {
        displayName,
        photoURL,
        bio,
        homeState,
        measurementUnit,
        dietaryPreferences: profile?.dietaryPreferences || [],
      });
      await refreshProfile();
      showToast('Profile updated.', 'success');
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-10 w-full space-y-10">
      <div className="pb-6 border-b border-[#DCD3C4]">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
          Your Account
        </p>
        <h1 className="font-serif text-4xl text-[#1E1B18]">Account Settings</h1>
        <p className="text-sm text-[#534D45] mt-1">{user?.email}</p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#DCD3C4] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#534D45] mb-1">Display Name</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#DCD3C4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#534D45] mb-1">Home State</label>
            <select
              value={homeState}
              onChange={(e) => setHomeState(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#DCD3C4] text-sm"
            >
              <option value="">Select state...</option>
              {US_STATES.map((st) => (
                <option key={st.slug} value={st.name}>{st.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#534D45] mb-1">Profile Picture URL</label>
          <input
            type="url"
            value={photoURL}
            onChange={(e) => setPhotoURL(e.target.value)}
            placeholder="https://..."
            className="w-full px-3 py-2.5 border border-[#DCD3C4] text-sm mb-2"
          />
          <label className="inline-flex items-center gap-1.5 text-xs text-[#0F4C54] cursor-pointer hover:underline">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Or upload avatar (requires Storage enabled)'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleUploadAvatar(f);
              }}
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#534D45] mb-1">Short Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell fellow cooks about your regional roots or favorite dishes..."
            className="w-full p-3 border border-[#DCD3C4] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#534D45] mb-1">Preferred Units</label>
          <select
            value={measurementUnit}
            onChange={(e) => setMeasurementUnit(e.target.value as MeasurementUnit)}
            className="px-3 py-2 border border-[#DCD3C4] text-sm"
          >
            <option value="imperial">Imperial (cups, oz, lb, °F)</option>
            <option value="metric">Metric (ml, g, kg, °C)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-[#0F4C54] text-white text-sm font-medium hover:bg-[#0A363C] disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl text-[#1E1B18]">Your Submitted Recipes</h2>
          <Link to="/recipes/new" className="text-sm font-medium text-[#0F4C54] hover:underline">
            + Submit a Recipe
          </Link>
        </div>
        {myRecipes.length === 0 ? (
          <p className="text-sm text-[#716A61] bg-white border border-[#DCD3C4] p-6">
            You haven’t submitted any community recipes yet.
          </p>
        ) : (
          <div className="bg-white border border-[#DCD3C4] divide-y divide-[#EFEAE0]">
            {myRecipes.map((r) => (
              <div key={r.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <Link to={`/recipes/${r.id}`} className="font-serif text-lg text-[#1E1B18] hover:text-[#0F4C54]">
                    {r.title}
                  </Link>
                  <p className="text-xs text-[#716A61]">
                    {r.category} · {r.status}
                  </p>
                </div>
                <Link to={`/recipes/${r.id}/edit`} className="text-xs text-[#0F4C54] hover:underline">
                  Edit
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
