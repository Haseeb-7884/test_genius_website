export default function CTA() {
  return (
    <section className="py-16 px-4 bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed]">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Test Your Knowledge?</h2>
        <p className="text-xl text-white/80 mb-8">Join TestGenius today and start your learning journey for free.</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {/* /register and /login live in the separate React app */}
          <a href="/register" className="px-8 py-3 bg-white text-[#1e3a5f] rounded-lg hover:bg-gray-100 transition font-medium">
            Register Now — It&apos;s Free!
          </a>
          <a href="/login" className="px-8 py-3 border-2 border-white text-white rounded-lg hover:bg-white hover:text-[#1e3a5f] transition font-medium">
            Sign In
          </a>
        </div>
      </div>
    </section>
  );
}