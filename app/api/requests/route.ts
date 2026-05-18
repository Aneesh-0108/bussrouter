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
// changes can be made 
    if (!route || !route.includes('→')) {
      return NextResponse.json(
        { error: 'Route must include "→"' },
        { status: 400 }
      );
    }

    //clean timings

    const cleanedTimings = timings.map((time) => time.trim())

    // if (!Array.isArray(timings) || timings.length === 0 || timings.some((time) => time.trim() === "")) {
    //   return NextResponse.json(
    //     { error: 'Timings must contain valid values ' },
    //     { status: 400 }
    //   );
    // }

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


export async function GET() {
  try{
    const requests = await prisma.request.findMany({
      where: {
        status: 'pending',
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(requests, {
      status: 200,

    });
  } catch(error) {
    console.error('Error fetching requests:',error);

    return NextResponse.json(
      { error: 'Failed to fetch requests'},
      { status: 500}
    );
  }
}