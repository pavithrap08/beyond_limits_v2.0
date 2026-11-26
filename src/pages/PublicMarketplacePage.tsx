import { Link } from 'react-router-dom';
import ArtMarketplaceView from '../components/art/ArtMarketplaceView';

export default function PublicMarketplacePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      <ArtMarketplaceView />
      
      {/* Callout for students / artisans */}
      <div className="card p-6 bg-gradient-to-r from-purple-900 to-indigo-900 text-white rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold">Are you a creative student artisan?</h3>
          <p className="text-xs text-purple-200 mt-1 max-w-xl">
            Register or sign in to your Beyond Limits student account to submit your paintings, pottery, handmade candles, and crafts for verification and marketplace listing.
          </p>
        </div>
        <Link
          to="/login"
          className="btn bg-white text-purple-900 hover:bg-purple-50 font-bold px-5 py-2 text-xs rounded-xl shadow-md shrink-0"
        >
          Sign In as Creator
        </Link>
      </div>
    </div>
  );
}
