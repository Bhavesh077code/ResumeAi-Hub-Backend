
import puppeteer from "puppeteer";
import cloudinary from "../config/cloudinary.js";

export const generatePDF = async (html) => {
  let browser;

  try {
    browser = await puppeteer.launch({
      headless: "new",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
      ],
    });

    const page = await browser.newPage();

    await page.setContent(html, {
      waitUntil: "networkidle0",
    });

    await page.evaluateHandle("document.fonts.ready");

    
    // Check height
    const isTooLong = await page.evaluate(() => {
      const body = document.body;
      const height = body.scrollHeight;

      const A4_HEIGHT = 1190 + 922;

      return height > A4_HEIGHT;
    });

    /*
    if (isTooLong) {
      throw new Error("RESUME_TOO_LONG");
    }
    */

    // Generate PDF in memory
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
    });

    await browser.close();
    browser = null;

    // Upload PDF directly to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "resume",
          resource_type: "image",
          public_id: `resume-${Date.now()}`,
          format: "pdf",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      uploadStream.end(pdfBuffer);
    });

    console.log(
      "PDF uploaded to Cloudinary:",
      result.secure_url
    );

    return result.secure_url;

  } catch (error) {
    if (browser) {
      await browser.close();
    }

    console.log(
      "PDF GENERATION ERROR:",
      error.message
    );

    if (error.message === "RESUME_TOO_LONG") {
      throw new Error(
        "Resume exceeds one A4 page. Please reduce content."
      );
    }

    throw error;
  }
};