import CollectionManager from '../components/CollectionManager';

const fields = [
  { name: 'title', label: 'Award name', required: true, max: 160 },
  { name: 'year', label: 'Year (optional)', max: 20 },
  { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
  { name: 'image', label: 'Award photo', type: 'image', folder: 'awards', aspect: 'aspect-[3/4]' },
  { name: 'active', label: 'Visible on website', type: 'toggle' },
];

export default function AwardsAdmin() {
  return (
    <CollectionManager
      endpoint="/admin/awards"
      title="Awards"
      description="Awards and recognitions shown on the Awards page and homepage."
      singular="award"
      fields={fields}
      blank={{ title: '', year: '', description: '', image: '', active: true }}
      titleKey="title"
      imageKey="image"
      visibleKey="active"
      subtitle={(d) => [d.year, d.description].filter(Boolean).join(' · ')}
      publicUrl={() => '/awards'}
    />
  );
}
