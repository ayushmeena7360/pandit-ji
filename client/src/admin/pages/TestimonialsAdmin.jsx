import CollectionManager from '../components/CollectionManager';

const fields = [
  { name: 'name', label: 'Customer name', required: true, max: 80 },
  { name: 'location', label: 'City / location (optional)', max: 80 },
  { name: 'content', label: 'Testimonial', type: 'textarea', rows: 5, max: 1500, required: true },
  { name: 'published', label: 'Published on website', type: 'toggle' },
];

export default function TestimonialsAdmin() {
  return (
    <CollectionManager
      endpoint="/admin/testimonials"
      title="Testimonials"
      description="Only add genuine feedback received from customers."
      singular="testimonial"
      fields={fields}
      blank={{ name: '', location: '', content: '', published: true }}
      titleKey="name"
      visibleKey="published"
      subtitle={(d) => `“${d.content}”`}
      publicUrl={() => '/#testimonials'}
    />
  );
}
