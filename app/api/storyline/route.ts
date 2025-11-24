import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'demo_key');

export async function POST(request: NextRequest) {
  try {
    const { brandContext } = await request.json();

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Based on this brand analysis:
Tags: ${brandContext.tags?.join(', ')}
Objects: ${brandContext.objects?.join(', ')}
Emotion: ${brandContext.emotion}
Personality: ${brandContext.personality}
Audience: ${brandContext.audience}

Create a cinematic 5-scene ad storyline with this structure:
- Scene 1 (Hook): 3-5 seconds, grab attention
- Scene 2 (Problem): 5-7 seconds, show the pain point
- Scene 3 (Product Reveal): 5-7 seconds, introduce solution
- Scene 4 (Lifestyle): 7-10 seconds, show transformation
- Scene 5 (CTA): 3-5 seconds, call to action

For each scene provide:
- title: scene name
- duration: seconds
- description: what happens visually (2 sentences)
- voiceover: script text (1-2 sentences)
- visualPrompt: detailed prompt for AI video generation (2-3 sentences describing camera work, mood, action)

Return as JSON with field "scenes" containing array of 5 scene objects.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    let storyline;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        storyline = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found');
      }
    } catch (e) {
      // Fallback storyline
      storyline = {
        scenes: [
          {
            title: 'Hook',
            duration: 4,
            description: 'Dynamic opening shot showing the product in an eye-catching way. Quick cuts and energetic movement capture attention immediately.',
            voiceover: 'What if everything could be better?',
            visualPrompt: 'Cinematic reveal with dramatic lighting, fast-paced zoom into product, high-contrast colors, dynamic camera movement, professional product photography aesthetic',
          },
          {
            title: 'Problem',
            duration: 6,
            description: 'Show relatable frustration or challenge that the audience faces. Visual metaphors communicate the pain point effectively.',
            voiceover: "We've all experienced the frustration of settling for less.",
            visualPrompt: 'Moody, slightly desaturated colors, medium shots showing everyday struggle, subtle slow motion for emphasis, documentary-style realism with emotional undertones',
          },
          {
            title: 'Product Reveal',
            duration: 6,
            description: 'Elegant product showcase highlighting key features and premium quality. Lighting and composition emphasize sophistication.',
            voiceover: 'Introducing a solution designed for those who demand excellence.',
            visualPrompt: 'Smooth tracking shot around product, pristine studio lighting, clean white or gradient background, macro details of craftsmanship, luxury brand aesthetic',
          },
          {
            title: 'Lifestyle',
            duration: 8,
            description: 'Show the product integrated into an aspirational lifestyle. Happy customers experiencing transformation and satisfaction.',
            voiceover: 'Experience the difference quality makes in your everyday life. Join thousands who have already made the switch.',
            visualPrompt: 'Bright, vibrant colors, lifestyle photography aesthetic, people engaging with product naturally, golden hour lighting, smooth gimbal movements, authentic joy and satisfaction',
          },
          {
            title: 'CTA',
            duration: 4,
            description: 'Strong closing with brand logo and clear call to action. Professional and memorable ending.',
            voiceover: 'Visit our website today. Limited time offer.',
            visualPrompt: 'Clean, centered composition with product and logo, subtle animation, premium color grading, professional commercial end card aesthetic with text overlay space',
          },
        ],
      };
    }

    return NextResponse.json(storyline);
  } catch (error) {
    console.error('Storyline error:', error);

    return NextResponse.json({
      scenes: [
        {
          title: 'Hook',
          duration: 4,
          description: 'Dynamic opening shot showing the product in an eye-catching way.',
          voiceover: 'What if everything could be better?',
          visualPrompt: 'Cinematic reveal with dramatic lighting, fast-paced zoom into product',
        },
        {
          title: 'Problem',
          duration: 6,
          description: 'Show relatable frustration that the audience faces.',
          voiceover: "We've all experienced settling for less.",
          visualPrompt: 'Moody colors, medium shots showing everyday struggle',
        },
        {
          title: 'Product Reveal',
          duration: 6,
          description: 'Elegant product showcase highlighting key features.',
          voiceover: 'Introducing a solution designed for excellence.',
          visualPrompt: 'Smooth tracking shot around product, pristine studio lighting',
        },
        {
          title: 'Lifestyle',
          duration: 8,
          description: 'Product integrated into an aspirational lifestyle.',
          voiceover: 'Experience the difference quality makes in your life.',
          visualPrompt: 'Bright colors, lifestyle photography, people engaging with product',
        },
        {
          title: 'CTA',
          duration: 4,
          description: 'Strong closing with clear call to action.',
          voiceover: 'Visit our website today.',
          visualPrompt: 'Clean composition with product and logo, premium color grading',
        },
      ],
    });
  }
}
