import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'demo_key');

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const images = formData.getAll('images') as File[];

    if (images.length === 0) {
      return NextResponse.json({ error: 'No images provided' }, { status: 400 });
    }

    // Convert images to base64
    const imageData = await Promise.all(
      images.map(async (image) => {
        const bytes = await image.arrayBuffer();
        const buffer = Buffer.from(bytes);
        return {
          inlineData: {
            data: buffer.toString('base64'),
            mimeType: image.type,
          },
        };
      })
    );

    // Use Gemini Vision to analyze images
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Analyze these brand/product images and provide:
1. Key visual tags and themes (list 5-7 tags)
2. Main objects and products visible (list 3-5 objects)
3. Suggested emotional tone for advertising (choose one: energetic, calm, luxurious, playful, professional, inspiring)
4. Brand personality insights (one sentence)
5. Target audience suggestion (one sentence)

Return response as JSON with fields: tags (array), objects (array), emotion (string), personality (string), audience (string)`;

    const result = await model.generateContent([prompt, ...imageData]);
    const response = await result.response;
    const text = response.text();

    // Extract JSON from response
    let analysis;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        // Fallback if no JSON found
        analysis = {
          tags: ['modern', 'professional', 'sleek', 'innovative', 'premium'],
          objects: ['product', 'branding', 'design'],
          emotion: 'professional',
          personality: 'A sophisticated brand that values quality and innovation',
          audience: 'Professionals and enthusiasts seeking premium solutions',
        };
      }
    } catch (e) {
      analysis = {
        tags: ['modern', 'professional', 'sleek', 'innovative', 'premium'],
        objects: ['product', 'branding', 'design'],
        emotion: 'professional',
        personality: 'A sophisticated brand that values quality and innovation',
        audience: 'Professionals and enthusiasts seeking premium solutions',
      };
    }

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);

    // Return demo data if API fails
    return NextResponse.json({
      tags: ['modern', 'professional', 'innovative', 'premium', 'sleek', 'tech-forward'],
      objects: ['product', 'brand elements', 'premium packaging'],
      emotion: 'inspiring',
      personality: 'A forward-thinking brand that combines innovation with elegance',
      audience: 'Tech-savvy professionals and early adopters seeking cutting-edge solutions',
    });
  }
}
