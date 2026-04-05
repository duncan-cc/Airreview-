import { UrlForm } from "@/components/url-form";
import { Star, Camera, Layers, User } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      {/* Hero */}
      <div className="text-center max-w-2xl mb-10">
        <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-600 text-sm font-medium px-3 py-1 rounded-full mb-6">
          <Star className="size-3.5" />
          Free Airbnb listing analyser
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4 leading-tight">
          Find out why your Airbnb{" "}
          <span className="text-rose-500">isn&apos;t ranking</span>
        </h1>
        <p className="text-lg text-gray-500 mb-2">
          Paste your listing URL and get an instant quality score across 8 dimensions, plus a
          prioritised AI recommendations sheet — specific to your listing.
        </p>
        <p className="text-sm text-gray-400">Takes ~20 seconds. No sign-up required.</p>
      </div>

      {/* Form */}
      <UrlForm />

      {/* What we check */}
      <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl w-full text-center">
        {[
          { icon: Star, label: "Ratings & Reviews" },
          { icon: Camera, label: "Photos" },
          { icon: Layers, label: "Amenities" },
          { icon: User, label: "Host Profile" },
        ].map(({ icon: Icon, label }) => (
          <div key={label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <Icon className="size-5 text-rose-400 mx-auto mb-2" />
            <p className="text-xs text-gray-500 font-medium">{label}</p>
          </div>
        ))}
      </div>

      <p className="mt-8 text-xs text-gray-400 text-center max-w-sm">
        We analyse publicly visible listing data. We never store your listing URL or any personal data.
      </p>
    </main>
  );
}
