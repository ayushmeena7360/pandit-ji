import CollectionManager from '../components/CollectionManager';

const fields = [
  { name: 'title', label: 'Service name', required: true, max: 120 },
  { name: 'slug', label: 'URL slug', hint: 'Leave blank to create from the name. Used in /services/<slug>.', max: 80 },
  { name: 'shortDescription', label: 'Short description', type: 'textarea', rows: 3, max: 600, hint: 'Shown in service lists.' },
  { name: 'description', label: 'Detailed description', type: 'textarea', rows: 7, hint: 'Shown on the service page. Leave a blank line between paragraphs.' },
  { name: 'highlights', label: 'Key points / what is included', type: 'list', addLabel: 'Add point' },
  { name: 'image', label: 'Service image', type: 'image', folder: 'services' },
  { name: 'active', label: 'Visible on website', type: 'toggle' },
  { name: 'showOnHome', label: 'Show on homepage', type: 'toggle' },
  { name: 'seo.title', label: 'SEO title (optional)', max: 160 },
  { name: 'seo.description', label: 'SEO description (optional)', max: 320 },
];

const blank = { title: '', slug: '', shortDescription: '', description: '', highlights: [], image: '', active: true, showOnHome: false, seo: { title: '', description: '' } };

export default function ServicesAdmin() {
  return (
    <CollectionManager
      endpoint="/admin/services"
      title="Services"
      description="Religious services shown on the website. Use the arrows to change the display order."
      singular="service"
      fields={fields}
      blank={blank}
      titleKey="title"
      imageKey="image"
      visibleKey="active"
      extraToggles={[{ key: 'showOnHome', label: 'Homepage' }]}
      subtitle={(d) => d.shortDescription}
      publicUrl={(d) => `/services/${d.slug}`}
    />
  );
}
