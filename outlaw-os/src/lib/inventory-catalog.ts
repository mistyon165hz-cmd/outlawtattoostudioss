/** Full tattoo-shop inventory catalog for seeding Shop Inventory. */

import type { Department, InventoryItem, Supplier } from './types';

export const INVENTORY_CATEGORIES: Record<Department, string[]> = {
  tattoo: [
    'Machines',
    'Needles',
    'Cartridges',
    'Ink',
    'Gloves',
    'PPE & Barriers',
    'Stencil Supplies',
    'Surfaces & Covers',
    'Power & Cables',
    'Furniture',
    'Cleaning',
  ],
  piercing: [
    'Titanium',
    'Gold',
    'Niobium',
    'Surgical Steel',
    'Needles',
    'Tools',
    'Aftercare',
    'Displays',
  ],
  retail: [
    'Apparel',
    'Aftercare',
    'Merch',
    'Gift Cards',
    'Jewelry',
    'Other',
  ],
};

export type CatalogSupplier = Omit<Supplier, 'id'> & { key: string };
export type CatalogItem = Omit<InventoryItem, 'id' | 'supplier_id'> & { supplier_key?: string };

export const CATALOG_SUPPLIERS: CatalogSupplier[] = [
  { key: 'kingpin', name: 'Kingpin Tattoo Supply', contact_name: 'Orders', email: 'orders@kingpin.com', phone: '(800) 555-1001', notes: 'Machines, needles, gloves, barriers.' },
  { key: 'eternal', name: 'Eternal Ink', contact_name: 'Wholesale', email: 'orders@eternalink.com', phone: '', notes: 'Primary ink line.' },
  { key: 'anatometal', name: 'Anatometal', contact_name: 'Sales', email: 'wholesale@anatometal.com', phone: '', notes: 'Implant-grade piercing jewelry.' },
  { key: 'industrial', name: 'Industrial Strength', contact_name: 'Sales', email: 'orders@industrialstrength.com', phone: '', notes: 'Body jewelry & tools.' },
  { key: 'hustle', name: 'Hustle Butter / Aftercare Co', contact_name: 'Wholesale', email: 'wholesale@hustlebutter.com', phone: '', notes: 'Client aftercare retail.' },
];

/** Comprehensive starter stock for a working tattoo + piercing studio. */
export const CATALOG_ITEMS: CatalogItem[] = [
  // Tattoo — machines & power
  { name: 'Cheyenne Hawk Pen', department: 'tattoo', category: 'Machines', stock: 4, low_threshold: 2, unit: 'unit', unit_cost: 450, supplier_key: 'kingpin' },
  { name: 'Bishop Rotary Wand', department: 'tattoo', category: 'Machines', stock: 3, low_threshold: 1, unit: 'unit', unit_cost: 380, supplier_key: 'kingpin' },
  { name: 'Coil Machine — Liner', department: 'tattoo', category: 'Machines', stock: 2, low_threshold: 1, unit: 'unit', unit_cost: 220, supplier_key: 'kingpin' },
  { name: 'Critical Atom Power Supply', department: 'tattoo', category: 'Power & Cables', stock: 5, low_threshold: 2, unit: 'unit', unit_cost: 185, supplier_key: 'kingpin' },
  { name: 'Clip Cord Covers (box)', department: 'tattoo', category: 'PPE & Barriers', stock: 18, low_threshold: 6, unit: 'box', unit_cost: 12, supplier_key: 'kingpin' },
  { name: 'RCA Cord Covers (box)', department: 'tattoo', category: 'PPE & Barriers', stock: 14, low_threshold: 5, unit: 'box', unit_cost: 11, supplier_key: 'kingpin' },

  // Needles & cartridges
  { name: 'Round Liner 3RL', department: 'tattoo', category: 'Needles', stock: 20, low_threshold: 8, unit: 'box', unit_cost: 16, supplier_key: 'kingpin' },
  { name: 'Round Liner 7RL', department: 'tattoo', category: 'Needles', stock: 16, low_threshold: 8, unit: 'box', unit_cost: 18, supplier_key: 'kingpin' },
  { name: 'Round Liner 9RL', department: 'tattoo', category: 'Needles', stock: 12, low_threshold: 6, unit: 'box', unit_cost: 18, supplier_key: 'kingpin' },
  { name: 'Round Shader 7RS', department: 'tattoo', category: 'Needles', stock: 14, low_threshold: 6, unit: 'box', unit_cost: 18, supplier_key: 'kingpin' },
  { name: 'Magnum 9M1', department: 'tattoo', category: 'Needles', stock: 15, low_threshold: 6, unit: 'box', unit_cost: 20, supplier_key: 'kingpin' },
  { name: 'Magnum 13M1', department: 'tattoo', category: 'Needles', stock: 12, low_threshold: 5, unit: 'box', unit_cost: 22, supplier_key: 'kingpin' },
  { name: 'Cartridge 3RL', department: 'tattoo', category: 'Cartridges', stock: 24, low_threshold: 10, unit: 'box', unit_cost: 28, supplier_key: 'kingpin' },
  { name: 'Cartridge 7RL', department: 'tattoo', category: 'Cartridges', stock: 22, low_threshold: 10, unit: 'box', unit_cost: 30, supplier_key: 'kingpin' },
  { name: 'Cartridge 9RM', department: 'tattoo', category: 'Cartridges', stock: 18, low_threshold: 8, unit: 'box', unit_cost: 32, supplier_key: 'kingpin' },
  { name: 'Cartridge 15CM', department: 'tattoo', category: 'Cartridges', stock: 14, low_threshold: 6, unit: 'box', unit_cost: 34, supplier_key: 'kingpin' },

  // Ink
  { name: 'Eternal Black', department: 'tattoo', category: 'Ink', stock: 30, low_threshold: 10, unit: 'bottle', unit_cost: 14, supplier_key: 'eternal' },
  { name: 'Eternal White', department: 'tattoo', category: 'Ink', stock: 18, low_threshold: 6, unit: 'bottle', unit_cost: 14, supplier_key: 'eternal' },
  { name: 'Eternal Crimson Red', department: 'tattoo', category: 'Ink', stock: 12, low_threshold: 4, unit: 'bottle', unit_cost: 15, supplier_key: 'eternal' },
  { name: 'Eternal True Blue', department: 'tattoo', category: 'Ink', stock: 10, low_threshold: 4, unit: 'bottle', unit_cost: 15, supplier_key: 'eternal' },
  { name: 'Eternal Forest Green', department: 'tattoo', category: 'Ink', stock: 8, low_threshold: 3, unit: 'bottle', unit_cost: 15, supplier_key: 'eternal' },
  { name: 'Gray Wash Set (light/mid/dark)', department: 'tattoo', category: 'Ink', stock: 9, low_threshold: 3, unit: 'set', unit_cost: 42, supplier_key: 'eternal' },
  { name: 'Ink Caps — Small (bag)', department: 'tattoo', category: 'Ink', stock: 40, low_threshold: 15, unit: 'bag', unit_cost: 6, supplier_key: 'kingpin' },
  { name: 'Ink Caps — Large (bag)', department: 'tattoo', category: 'Ink', stock: 35, low_threshold: 12, unit: 'bag', unit_cost: 7, supplier_key: 'kingpin' },

  // Gloves / PPE
  { name: 'Nitrile Gloves S', department: 'tattoo', category: 'Gloves', stock: 10, low_threshold: 4, unit: 'box', unit_cost: 12, supplier_key: 'kingpin' },
  { name: 'Nitrile Gloves M', department: 'tattoo', category: 'Gloves', stock: 16, low_threshold: 6, unit: 'box', unit_cost: 12, supplier_key: 'kingpin' },
  { name: 'Nitrile Gloves L', department: 'tattoo', category: 'Gloves', stock: 14, low_threshold: 6, unit: 'box', unit_cost: 12, supplier_key: 'kingpin' },
  { name: 'Nitrile Gloves XL', department: 'tattoo', category: 'Gloves', stock: 8, low_threshold: 3, unit: 'box', unit_cost: 12, supplier_key: 'kingpin' },
  { name: 'Dental Bibs (case)', department: 'tattoo', category: 'PPE & Barriers', stock: 6, low_threshold: 2, unit: 'case', unit_cost: 38, supplier_key: 'kingpin' },
  { name: 'Machine Bags (box)', department: 'tattoo', category: 'PPE & Barriers', stock: 12, low_threshold: 4, unit: 'box', unit_cost: 14, supplier_key: 'kingpin' },
  { name: 'Barrier Film Roll', department: 'tattoo', category: 'PPE & Barriers', stock: 10, low_threshold: 3, unit: 'roll', unit_cost: 22, supplier_key: 'kingpin' },
  { name: 'Face Masks (box)', department: 'tattoo', category: 'PPE & Barriers', stock: 8, low_threshold: 3, unit: 'box', unit_cost: 9, supplier_key: 'kingpin' },

  // Stencil / surfaces
  { name: 'Stencil Transfer Paper', department: 'tattoo', category: 'Stencil Supplies', stock: 20, low_threshold: 6, unit: 'pack', unit_cost: 22, supplier_key: 'kingpin' },
  { name: 'Stencil Solution (bottle)', department: 'tattoo', category: 'Stencil Supplies', stock: 14, low_threshold: 5, unit: 'bottle', unit_cost: 11, supplier_key: 'kingpin' },
  { name: 'Thermal Stencil Paper', department: 'tattoo', category: 'Stencil Supplies', stock: 10, low_threshold: 4, unit: 'pack', unit_cost: 28, supplier_key: 'kingpin' },
  { name: 'Razors — Disposable (box)', department: 'tattoo', category: 'Surfaces & Covers', stock: 18, low_threshold: 6, unit: 'box', unit_cost: 8, supplier_key: 'kingpin' },
  { name: 'Green Soap Concentrate', department: 'tattoo', category: 'Cleaning', stock: 8, low_threshold: 3, unit: 'bottle', unit_cost: 16, supplier_key: 'kingpin' },
  { name: 'Surface Disinfectant (gal)', department: 'tattoo', category: 'Cleaning', stock: 6, low_threshold: 2, unit: 'gallon', unit_cost: 24, supplier_key: 'kingpin' },
  { name: 'Paper Towels (case)', department: 'tattoo', category: 'Cleaning', stock: 5, low_threshold: 2, unit: 'case', unit_cost: 32, supplier_key: 'kingpin' },
  { name: 'Arm Rest Covers (box)', department: 'tattoo', category: 'Surfaces & Covers', stock: 12, low_threshold: 4, unit: 'box', unit_cost: 18, supplier_key: 'kingpin' },
  { name: 'Table Paper Roll', department: 'tattoo', category: 'Surfaces & Covers', stock: 7, low_threshold: 2, unit: 'roll', unit_cost: 26, supplier_key: 'kingpin' },
  { name: 'Artist Chair', department: 'tattoo', category: 'Furniture', stock: 6, low_threshold: 2, unit: 'unit', unit_cost: 160, supplier_key: 'kingpin' },
  { name: 'Client Bed / Table', department: 'tattoo', category: 'Furniture', stock: 4, low_threshold: 1, unit: 'unit', unit_cost: 420, supplier_key: 'kingpin' },

  // Piercing jewelry
  { name: 'Titanium Flat Back Labret 16g', department: 'piercing', category: 'Titanium', stock: 60, low_threshold: 20, unit: 'piece', unit_cost: 9, supplier_key: 'anatometal' },
  { name: 'Titanium Flat Back Labret 18g', department: 'piercing', category: 'Titanium', stock: 48, low_threshold: 15, unit: 'piece', unit_cost: 9, supplier_key: 'anatometal' },
  { name: 'Titanium Hoop 16g', department: 'piercing', category: 'Titanium', stock: 36, low_threshold: 12, unit: 'piece', unit_cost: 14, supplier_key: 'anatometal' },
  { name: 'Titanium Nostril Screw', department: 'piercing', category: 'Titanium', stock: 40, low_threshold: 12, unit: 'piece', unit_cost: 11, supplier_key: 'anatometal' },
  { name: 'Titanium Curved Barbell', department: 'piercing', category: 'Titanium', stock: 28, low_threshold: 10, unit: 'piece', unit_cost: 12, supplier_key: 'anatometal' },
  { name: '14k Gold Hoop', department: 'piercing', category: 'Gold', stock: 10, low_threshold: 4, unit: 'piece', unit_cost: 65, supplier_key: 'anatometal' },
  { name: '14k Gold Flat Back', department: 'piercing', category: 'Gold', stock: 8, low_threshold: 3, unit: 'piece', unit_cost: 78, supplier_key: 'anatometal' },
  { name: 'Niobium Seamless Ring', department: 'piercing', category: 'Niobium', stock: 20, low_threshold: 6, unit: 'piece', unit_cost: 16, supplier_key: 'industrial' },
  { name: 'Surgical Steel Captive Bead Ring', department: 'piercing', category: 'Surgical Steel', stock: 24, low_threshold: 8, unit: 'piece', unit_cost: 6, supplier_key: 'industrial' },
  { name: 'Surgical Steel Barbell', department: 'piercing', category: 'Surgical Steel', stock: 30, low_threshold: 10, unit: 'piece', unit_cost: 5, supplier_key: 'industrial' },

  // Piercing tools / needles
  { name: 'Piercing Needle 14g', department: 'piercing', category: 'Needles', stock: 40, low_threshold: 12, unit: 'box', unit_cost: 15, supplier_key: 'kingpin' },
  { name: 'Piercing Needle 16g', department: 'piercing', category: 'Needles', stock: 45, low_threshold: 15, unit: 'box', unit_cost: 15, supplier_key: 'kingpin' },
  { name: 'Piercing Needle 18g', department: 'piercing', category: 'Needles', stock: 40, low_threshold: 12, unit: 'box', unit_cost: 14, supplier_key: 'kingpin' },
  { name: 'Piercing Needle 20g', department: 'piercing', category: 'Needles', stock: 30, low_threshold: 10, unit: 'box', unit_cost: 14, supplier_key: 'kingpin' },
  { name: 'Hemostat Forceps', department: 'piercing', category: 'Tools', stock: 8, low_threshold: 2, unit: 'unit', unit_cost: 28, supplier_key: 'kingpin' },
  { name: 'Pennington Forceps', department: 'piercing', category: 'Tools', stock: 6, low_threshold: 2, unit: 'unit', unit_cost: 32, supplier_key: 'kingpin' },
  { name: 'Receiving Tubes (set)', department: 'piercing', category: 'Tools', stock: 10, low_threshold: 3, unit: 'set', unit_cost: 18, supplier_key: 'industrial' },
  { name: 'Piercing Corks (bag)', department: 'piercing', category: 'Tools', stock: 20, low_threshold: 6, unit: 'bag', unit_cost: 5, supplier_key: 'kingpin' },
  { name: 'Autoclave Pouches (box)', department: 'piercing', category: 'Tools', stock: 12, low_threshold: 4, unit: 'box', unit_cost: 22, supplier_key: 'kingpin' },
  { name: 'Jewelry Display Stand', department: 'piercing', category: 'Displays', stock: 4, low_threshold: 1, unit: 'unit', unit_cost: 45, supplier_key: 'industrial' },
  { name: 'Piercing Aftercare Spray', department: 'piercing', category: 'Aftercare', stock: 36, low_threshold: 12, unit: 'bottle', unit_cost: 4, supplier_key: 'hustle' },

  // Retail
  { name: 'Shop Hoodie — Black S', department: 'retail', category: 'Apparel', stock: 8, low_threshold: 2, unit: 'unit', unit_cost: 28 },
  { name: 'Shop Hoodie — Black M', department: 'retail', category: 'Apparel', stock: 12, low_threshold: 3, unit: 'unit', unit_cost: 28 },
  { name: 'Shop Hoodie — Black L', department: 'retail', category: 'Apparel', stock: 12, low_threshold: 3, unit: 'unit', unit_cost: 28 },
  { name: 'Shop Hoodie — Black XL', department: 'retail', category: 'Apparel', stock: 8, low_threshold: 2, unit: 'unit', unit_cost: 28 },
  { name: 'Logo Tee — Black M', department: 'retail', category: 'Apparel', stock: 16, low_threshold: 4, unit: 'unit', unit_cost: 12 },
  { name: 'Logo Tee — Black L', department: 'retail', category: 'Apparel', stock: 16, low_threshold: 4, unit: 'unit', unit_cost: 12 },
  { name: 'Snapback Hat — Black', department: 'retail', category: 'Apparel', stock: 14, low_threshold: 4, unit: 'unit', unit_cost: 10 },
  { name: 'Hustle Butter Deluxe', department: 'retail', category: 'Aftercare', stock: 40, low_threshold: 12, unit: 'jar', unit_cost: 7, supplier_key: 'hustle' },
  { name: 'Aftercare Balm', department: 'retail', category: 'Aftercare', stock: 48, low_threshold: 15, unit: 'jar', unit_cost: 6, supplier_key: 'hustle' },
  { name: 'Antibacterial Soap (retail)', department: 'retail', category: 'Aftercare', stock: 30, low_threshold: 10, unit: 'bottle', unit_cost: 5, supplier_key: 'hustle' },
  { name: 'Flash Sheet Print Pack', department: 'retail', category: 'Merch', stock: 25, low_threshold: 8, unit: 'pack', unit_cost: 4 },
  { name: 'Sticker Pack', department: 'retail', category: 'Merch', stock: 60, low_threshold: 20, unit: 'pack', unit_cost: 1.5 },
  { name: 'Gift Card — $50', department: 'retail', category: 'Gift Cards', stock: 20, low_threshold: 5, unit: 'card', unit_cost: 0 },
  { name: 'Gift Card — $100', department: 'retail', category: 'Gift Cards', stock: 20, low_threshold: 5, unit: 'card', unit_cost: 0 },
  { name: 'Gift Card — $200', department: 'retail', category: 'Gift Cards', stock: 10, low_threshold: 3, unit: 'card', unit_cost: 0 },
  { name: 'Retail Titanium Stud Display', department: 'retail', category: 'Jewelry', stock: 24, low_threshold: 8, unit: 'piece', unit_cost: 10, supplier_key: 'anatometal' },
];
