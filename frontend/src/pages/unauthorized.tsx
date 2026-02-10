export default function Unauthorized() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh]">
      <h1 className="text-4xl font-bold mb-4 text-red-600">Unauthorized</h1>
      <p className="text-lg">You do not have permission to access this page.</p>
    </div>
  );
}
