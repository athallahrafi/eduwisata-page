export default function TitleSection({ props = 'Products' }) {
  return (
    <div className="mt-3">
      <h2 className="text-start edu-h2-marketing mb-0">{props}</h2>
    </div>
  );
}
