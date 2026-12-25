import { Document, Model, Schema, Types, model, models } from "mongoose";

export type ServiceabilityStatus =
  | "pending_integration"
  | "serviceable"
  | "not_serviceable";

export interface AddressServiceability {
  provider: "shiprocket";
  status: ServiceabilityStatus;
  checkedAt: Date | null;
}

export interface IAddress {
  userId: Types.ObjectId;
  fullName: string;
  mobileNumber: string;
  houseFlatBuilding: string;
  streetAreaLocality: string;
  landmark?: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
  serviceability: AddressServiceability;
}

export interface SafeAddress {
  id: string;
  fullName: string;
  mobileNumber: string;
  houseFlatBuilding: string;
  streetAreaLocality: string;
  landmark?: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
  serviceability: AddressServiceability;
  createdAt: Date;
  updatedAt: Date;
}

export interface AddressDocument extends IAddress, Document {
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<AddressDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer reference is required"],
    },
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [100, "Full name cannot exceed 100 characters"],
    },
    mobileNumber: {
      type: String,
      required: [true, "Mobile number is required"],
      trim: true,
      match: [/^[6-9]\d{9}$/, "Please provide a valid 10-digit Indian mobile number"],
    },
    houseFlatBuilding: {
      type: String,
      required: [true, "House / Flat / Building is required"],
      trim: true,
      minlength: [2, "House / Flat / Building must be at least 2 characters"],
      maxlength: [150, "House / Flat / Building cannot exceed 150 characters"],
    },
    streetAreaLocality: {
      type: String,
      required: [true, "Street / Area / Locality is required"],
      trim: true,
      minlength: [2, "Street / Area / Locality must be at least 2 characters"],
      maxlength: [180, "Street / Area / Locality cannot exceed 180 characters"],
    },
    landmark: {
      type: String,
      trim: true,
      maxlength: [150, "Landmark cannot exceed 150 characters"],
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
      minlength: [2, "City must be at least 2 characters"],
      maxlength: [100, "City cannot exceed 100 characters"],
    },
    state: {
      type: String,
      required: [true, "State is required"],
      trim: true,
      minlength: [2, "State must be at least 2 characters"],
      maxlength: [100, "State cannot exceed 100 characters"],
    },
    pinCode: {
      type: String,
      required: [true, "PIN code is required"],
      trim: true,
      match: [/^[1-9][0-9]{5}$/, "Please provide a valid 6-digit Indian PIN code"],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    serviceability: {
      type: new Schema<AddressServiceability>(
        {
          provider: {
            type: String,
            enum: ["shiprocket"],
            default: "shiprocket",
          },
          status: {
            type: String,
            enum: ["pending_integration", "serviceable", "not_serviceable"],
            default: "pending_integration",
          },
          checkedAt: {
            type: Date,
            default: null,
          },
        },
        { _id: false },
      ),
      default: () => ({
        provider: "shiprocket",
        status: "pending_integration",
        checkedAt: null,
      }),
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

addressSchema.index({ userId: 1, createdAt: -1 });
addressSchema.index({ userId: 1, isDefault: 1 });

export function toSafeAddress(address: AddressDocument): SafeAddress {
  return {
    id: address._id.toString(),
    fullName: address.fullName,
    mobileNumber: address.mobileNumber,
    houseFlatBuilding: address.houseFlatBuilding,
    streetAreaLocality: address.streetAreaLocality,
    ...(address.landmark ? { landmark: address.landmark } : {}),
    city: address.city,
    state: address.state,
    pinCode: address.pinCode,
    isDefault: address.isDefault,
    serviceability: address.serviceability,
    createdAt: address.createdAt,
    updatedAt: address.updatedAt,
  };
}

export const Address: Model<AddressDocument> =
  (models.Address as Model<AddressDocument> | undefined) ??
  model<AddressDocument>("Address", addressSchema);
