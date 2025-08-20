const Guardrails = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-500 to-pink-500 animate-pulse">
          Coming Soon...
        </h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm">
          We’re working on something exciting. Stay tuned!
        </p>
        <img
          src="/public/coming_soon.png"
          alt="Coming Soon Illustration"
          className="w-[300px] md:w-[400px] lg:w-[500px] h-auto"
        />
      </div>
    </div>
  );
};

export default Guardrails;
