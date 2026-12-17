import { z } from 'zod';

export const updateUserDetailsSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  email: z.string().email('Invalid email address'),
  unitnumber: z.string().min(1, 'Unit number is required'),
  role: z.string().optional(),
  handicapped: z.boolean().optional(),
  hoaid: z.string().optional(),
  company: z.string().optional(),
});
export const updateUserProfileSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  pincode: z.string().min(1, 'Pincode is required').optional(),
  company: z.string().optional()
});

export const updateUnitDetailsSchema = z.object({
   inventory_allowed_owner: z.number().min(1, 'Inventory allowed owner is required'),
  parking_allowed_renter: z.number().min(1, 'Parking allowed renter is required'),
  parking_allowed_owner: z.number().min(1),
  owner_free_parking: z.number().min(1),
  renter_free_parking: z.number().min(1),
});

const pinReplacementsSchema = z.object({
  previous: z.array(z.string().min(1)).min(1),
  replacement: z.array(z.string().length(4).regex(/^\d{4}$/)).min(1),
}).strict().refine(({ previous, replacement }) => previous.length === replacement.length, {
  message: 'The number of PINs must stay the same',
});

export const updateUnitPincodesSchema = z.object({
  changes: z.array(z.object({
    unitId: z.string().regex(/^[a-f\d]{24}$/),
    renterPincodes: pinReplacementsSchema.optional(),
    dayUsePincodes: pinReplacementsSchema.optional(),
  }).strict().refine(change => change.renterPincodes || change.dayUsePincodes, {
    message: 'At least one PIN column must be changed',
  })).min(1).refine(changes => new Set(changes.map(change => change.unitId)).size === changes.length, {
    message: 'Each unit may appear only once',
  }),
}).strict();

/*
bedrooms: z.coerce.number({
  required_error: "Bedrooms is required",
  invalid_type_error: "Bedrooms is required",
}).min(1, "Bedrooms is required"),
*/
