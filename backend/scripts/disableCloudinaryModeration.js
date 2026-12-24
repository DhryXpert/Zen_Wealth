/**
 * Maintenance script to disable Cloudinary upload preset moderation
 * and approve any pending moderated media assets.
 *
 * Usage:
 *   cd backend
 *   node scripts/disableCloudinaryModeration.js
 */

const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function disableModeration() {
  console.log("--- Cloudinary Moderation Disable Tool ---\n");

  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    console.error(
      "[ERROR] Cloudinary credentials not found. Make sure backend/.env exists and is configured.",
    );
    return;
  }

  try {
    console.log("Step 1: Checking Upload Presets...");
    const presetsResult = await cloudinary.api.upload_presets();

    for (const preset of presetsResult.presets) {
      console.log(`Updating preset: ${preset.name}...`);
      await cloudinary.api.update_upload_preset(preset.name, {
        moderation: null,
        quality_analysis: false,
        accessibility_analysis: false,
        cinemagraph_analysis: false,
      });
      console.log(`[SUCCESS] Moderation disabled for preset: ${preset.name}`);
    }

    console.log("\nStep 2: Checking for resources pending moderation...");
    const resourceTypes = ["image", "video"];

    for (const type of resourceTypes) {
      let next_cursor = null;
      do {
        const pending = await cloudinary.api.resources({
          resource_type: type,
          moderation_status: "pending",
          max_results: 500,
          next_cursor,
        });

        if (pending.resources.length > 0) {
          const publicIds = pending.resources.map((r) => r.public_id);
          console.log(
            `Found ${publicIds.length} pending ${type} resources. Approving...`,
          );

          for (let i = 0; i < publicIds.length; i++) {
            const publicId = publicIds[i];
            process.stdout.write(
              `\rApproving: ${i + 1}/${publicIds.length} resources... `,
            );

            try {
              await cloudinary.api.update(publicId, {
                moderation_status: "approved",
                resource_type: type,
              });
            } catch (err) {
              if (
                err.message &&
                err.message.includes("not marked for moderation")
              ) {
                continue;
              }
              throw err;
            }
          }
          console.log(
            `\n[SUCCESS] Processed ${publicIds.length} ${type} resources.`,
          );
        }
        next_cursor = pending.next_cursor;
      } while (next_cursor);
    }

    console.log("\n=============================================");
    console.log("FINISHED: All moderation settings turned off.");
    console.log("=============================================");
  } catch (error) {
    const errorMsg =
      error.message || (error.error && error.error.message) || "Unknown error";
    console.error("\n[ERROR] Failed to disable moderation:", errorMsg);

    if (errorMsg.toLowerCase().includes("admin api")) {
      console.log(
        "\nTip: Ensure your API Key and Secret have Admin permissions.",
      );
    }
  }
}

disableModeration();
