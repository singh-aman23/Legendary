import { NextResponse } from 'next/server';
import axios from 'axios';

let problemsCache = null;
let lastFetchTime = null;
const CACHE_DURATION_MS = 60 * 60 * 1000; // 1 hour

async function fetchProblems() {
    try {
        const response = await axios.get('https://codeforces.com/api/problemset.problems');
        if (response.data.status === 'OK') {
            problemsCache = response.data.result.problems;
            lastFetchTime = Date.now();
            console.log('Successfully fetched and cached Codeforces problems.');
        } else {
            console.error('Codeforces API returned non-OK status:', response.data.comment);
        }
    } catch (error) {
        console.error('Error fetching problems from Codeforces API:', error.message);
    }
}

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const rating = searchParams.get('rating');

    if (!rating || isNaN(rating)) {
        return NextResponse.json(
            { error: 'Please provide a valid numeric rating.' },
            { status: 400 }
        );
    }

    const targetRating = parseInt(rating, 10);

    // Refresh cache if needed
    if (!problemsCache || (Date.now() - lastFetchTime > CACHE_DURATION_MS)) {
        await fetchProblems();
    }

    if (!problemsCache) {
        return NextResponse.json(
            { error: 'Failed to retrieve problems from Codeforces. Please try again later.' },
            { status: 500 }
        );
    }

    // Filter problems by rating
    const matchingProblems = problemsCache.filter(p => p.rating === targetRating);

    if (matchingProblems.length === 0) {
        return NextResponse.json(
            { error: `No problems found with rating ${targetRating}.` },
            { status: 404 }
        );
    }

    // Shuffle and pick up to 5 problems
    const shuffled = [...matchingProblems].sort(() => 0.5 - Math.random());
    const selectedProblems = shuffled.slice(0, 5);

    // Prevent browser caching
    const response = NextResponse.json(selectedProblems);
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    
    return response;
}
