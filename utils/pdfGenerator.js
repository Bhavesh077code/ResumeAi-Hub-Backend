/*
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

    
    if (isTooLong) {
      throw new Error("RESUME_TOO_LONG");
    }
    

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

*/



import puppeteer from "puppeteer";
import cloudinary from "../config/cloudinary.js";

export const generatePDF = async (html) => {
  let browser = null;

  try {
    console.log("Starting PDF generation...");

    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
      ],
    });

    const page = await browser.newPage();

    // A4 size at 96 DPI
    await page.setViewport({
      width: 794,
      height: 1123,
      deviceScaleFactor: 1,
    });

    console.log("Setting HTML...");

    await page.setContent(html, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });

    // Wait for fonts
    await page.evaluate(async () => {
      if (document.fonts) {
        await document.fonts.ready;
      }
    });

    // Wait for images
    await page.evaluate(async () => {
      const images = Array.from(document.images);

      await Promise.all(
        images.map((img) => {
          if (img.complete) {
            return Promise.resolve();
          }

          return new Promise((resolve) => {
            img.addEventListener("load", resolve, {
              once: true,
            });

            img.addEventListener("error", resolve, {
              once: true,
            });
          });
        })
      );
    });

    // Debug page dimensions
    const dimensions = await page.evaluate(() => {
      const body = document.body;
      const html = document.documentElement;

      return {
        bodyScrollHeight: body.scrollHeight,
        bodyOffsetHeight: body.offsetHeight,
        htmlScrollHeight: html.scrollHeight,
        htmlOffsetHeight: html.offsetHeight,
        clientHeight: html.clientHeight,
      };
    });

    console.log("PAGE DIMENSIONS:", dimensions);

    const contentHeight = Math.max(
      dimensions.bodyScrollHeight,
      dimensions.bodyOffsetHeight,
      dimensions.htmlScrollHeight,
      dimensions.htmlOffsetHeight
    );

    // A4 height ≈ 1123px at 96 DPI
    const A4_HEIGHT = 1123;

    console.log("Content height:", contentHeight);
    console.log("Allowed A4 height:", A4_HEIGHT);

    if (contentHeight > A4_HEIGHT) {
      console.log("Resume is too long!");

      throw new Error("RESUME_TOO_LONG");
    }

    console.log("Generating PDF...");

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: false,
      margin: {
        top: "0",
        right: "0",
        bottom: "0",
        left: "0",
      },
    });

    console.log(
      "PDF generated:",
      pdfBuffer.length,
      "bytes"
    );

    await browser.close();
    browser = null;

    console.log("Uploading PDF to Cloudinary...");

    const result = await new Promise((resolve, reject) => {
      const uploadStream =
        cloudinary.uploader.upload_stream(
          {
            folder: "resume",
            resource_type: "image",
            public_id: `resume-${Date.now()}`,
            format: "pdf",
          },
          (error, result) => {
            if (error) {
              console.error(
                "Cloudinary upload error:",
                error
              );

              reject(error);
              return;
            }

            resolve(result);
          }
        );

      uploadStream.on("error", reject);

      uploadStream.end(pdfBuffer);
    });

    console.log(
      "PDF uploaded successfully:",
      result.secure_url
    );

    return result.secure_url;
  } catch (error) {
    if (browser) {
      await browser.close();
      browser = null;
    }

    console.error(
      "PDF GENERATION ERROR:",
      error
    );

    if (error.message === "RESUME_TOO_LONG") {
      throw new Error(
        "Resume exceeds one A4 page. Please reduce content."
      );
    }

    throw error;
  }
};

























/*
// utils/pdfGenerator.js
import pdf from 'html-pdf';
import cloudinary from "../config/cloudinary.js";
import { Readable } from 'stream';

export const generatePDF = (html) => {
  return new Promise((resolve, reject) => {
    const options = {
      format: 'A4',
      border: {
        top: '20px',
        bottom: '20px',
        left: '20px',
        right: '20px'
      },
      quality: '100',
      timeout: 60000
    };

    pdf.create(html, options).toBuffer((err, buffer) => {
      if (err) {
        console.error('PDF generation error:', err);
        reject(err);
        return;
      }

      // Upload to Cloudinary
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "resume",
          resource_type: "auto",
          public_id: `resume-${Date.now()}`,
          format: "pdf",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            console.log("PDF uploaded to Cloudinary:", result.secure_url);
            resolve(result.secure_url);
          }
        }
      );

      // Create a readable stream from buffer and pipe to Cloudinary
      const readableStream = new Readable();
      readableStream.push(buffer);
      readableStream.push(null);
      readableStream.pipe(uploadStream);
    });
  });
};

*/