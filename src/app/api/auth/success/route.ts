import { NextRequest } from 'next/server';
import { redirect } from 'next/navigation';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sessionId = searchParams.get('session_id');
  
  if (sessionId) {
    // Redirect to dashboard with success message
    redirect('/dashboard?payment=success');
  }
  
  redirect('/dashboard');
}