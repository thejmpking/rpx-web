import initialContent from './content-defaults.json'

export type Content = typeof initialContent
export type Page = keyof Content['seo']['titles']
export type Product = Content['products'][number]

export const defaultContent: Content = initialContent

export const illustrations = {
  hardware: 'Hardware', tools: 'Power tools', hand: 'Hand tools', fasteners: 'Fasteners',
  cement: 'Cement', boards: 'Gypsum & blocks', measuring: 'Measuring', hvac: 'HVAC', paints: 'Paints',
}

export const capabilityIcons = {
  Package: 'Package', ShieldCheck: 'Shield', Boxes: 'Boxes',
  Truck: 'Truck', Thermometer: 'Thermometer', Headphones: 'Headphones',
}
