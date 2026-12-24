const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    profileImageUrl: {
      type: String,
      default: null,
    },
    refreshTokenHashes: {
      type: [String],
      select: false,
      default: [],
    },
  },
  { timestamps: true },
);

const stripSensitiveFields = (_doc, ret) => {
  delete ret.password;
  delete ret.refreshTokenHashes;
  delete ret.__v;
  return ret;
};

UserSchema.set("toJSON", { transform: stripSensitiveFields });
UserSchema.set("toObject", { transform: stripSensitiveFields });

// Hash password before saving
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Compare passwords
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);
