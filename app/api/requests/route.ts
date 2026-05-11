import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

type BusRequestInput = {
  name: string;
  route: string;
  timings: string[];
};

export async function POST(request: Request) {
  try {
    console.log('API HIT');

    const body: BusRequestInput = await request.json();
    const { name, route, timings } = body;

    // Validation
    if (!name || name.trim() === '') {
      return NextResponse.json(
        { error: 'Name must not be empty' },
        { status: 400 }
      );
    }

    if (!route || !route.includes('→')) {
      return NextResponse.json(
        { error: 'Route must include "→"' },
        { status: 400 }
      );
    }

    if (!Array.isArray(timings) || timings.length === 0) {
      return NextResponse.json(
        { error: 'Timings must be an array with at least 1 value' },
        { status: 400 }
      );
    }

    // Database operation
    const createdRequest = await prisma.request.create({
      data: {
        name: name.trim(),
        route: route.trim(),
        timings: JSON.stringify(timings),
        status: 'pending',
      },
    });

    console.log('Saved request:', createdRequest);

    return NextResponse.json(
      { message: 'Request saved' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error in POST /api/requests:', error);
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}
