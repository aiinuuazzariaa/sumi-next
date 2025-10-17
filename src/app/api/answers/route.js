import { PrismaClient } from '../../../../generated/prisma/index.js';

const prisma = new PrismaClient();

export async function POST(req) {
  try {
    const { answers } = await req.json();

    const saved = await prisma.answers.create({
      data: { answers },
    });

    return new Response(JSON.stringify(saved), {
      headers: { 'Content-Type': 'application/json' },
      status: 201,
    });
  } catch (err) {
    console.error('Error saving answers:', err);
    return new Response(JSON.stringify({ error: 'Failed to save answers' }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    });
  }
}

export async function GET() {
  try {
    const data = await prisma.answers.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return new Response(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Failed to fetch data' }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    });
  }
}
