import { NextResponse } from 'next/server';
import { records } from '../_data';

export async function GET() {
  return NextResponse.json(records);
}
