import CollectionManager from '../components/CollectionManager';

const fields = [
  { name: 'name', label: 'Place name', required: true, max: 120 },
  { name: 'slug', label: 'Anchor slug', hint: 'Leave blank to create from the name.', max: 80 },
  { name: 'description', label: 'Description', type: 'textarea', rows: 6, hint: 'Leave a blank line between paragraphs.' },
  {
    name: 'facts', label: 'Facts (significance, location, timings…)', type: 'repeater', itemLabel: 'Fact',
    fields: [{ name: 'label', label: 'Label', full: true }, { name: 'text', label: 'Text', type: 'textarea', rows: 2 }],
  },
  { name: 'image', label: 'Main image', type: 'image', folder: 'gaya' },
  { name: 'gallery', label: 'More photos', type: 'gallery', folder: 'gaya' },
  { name: 'active', label: 'Visible on website', type: 'toggle' },
];

export default function GayaPlacesAdmin() {
  return (
    <CollectionManager
      endpoint="/admin/gaya-places"
      title="Gaya Ji Places"
      description="Temples and sacred sites shown on the Gaya Ji Darshan page."
      singular="place"
      fields={fields}
      blank={{ name: '', slug: '', description: '', facts: [], image: '', gallery: [], active: true }}
      titleKey="name"
      imageKey="image"
      visibleKey="active"
      subtitle={(d) => d.description}
      publicUrl={(d) => `/gaya-ji-darshan#${d.slug}`}
    />
  );
}
