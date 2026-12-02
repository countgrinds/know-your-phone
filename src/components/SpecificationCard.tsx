
type SpecificationCardProps = {
  title: string;
  grade: string;
};

export default function SpecificationCard({
  title,
  grade,
}: SpecificationCardProps) {
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
      <h2 className="text-lg font-semibold text-white">
        {title}
      </h2>

      <p className="text-green-400 text-2xl font-bold mt-3">
        {grade}
      </p>
    </div>
  );
}
