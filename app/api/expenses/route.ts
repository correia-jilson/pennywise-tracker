import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

const categorySelect = {
  select: { id: true, name: true, color: true, icon: true },
}

function errorResponse(message: string, error: unknown, status = 500) {
  console.error(message, error)
  return NextResponse.json({ error: message }, { status })
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId') || 'demo-user'

    const expenses = await prisma.expense.findMany({
      where: { userId },
      include: { category: categorySelect },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    })

    return NextResponse.json(expenses)
  } catch (error) {
    return errorResponse('Failed to fetch expenses', error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { description, date, categoryId, userId = 'demo-user' } = body
    const amount = Number(body.amount)

    if (!Number.isFinite(amount) || amount <= 0 || amount > 999_999.99) {
      return NextResponse.json(
        { error: 'Amount must be a positive number' },
        { status: 400 }
      )
    }
    if (
      typeof description !== 'string' ||
      !description.trim() ||
      description.length > 200
    ) {
      return NextResponse.json(
        { error: 'Description is required (max 200 characters)' },
        { status: 400 }
      )
    }
    const parsedDate = new Date(date)
    if (!date || Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { error: 'A valid date is required' },
        { status: 400 }
      )
    }
    if (!categoryId) {
      return NextResponse.json(
        { error: 'Category is required' },
        { status: 400 }
      )
    }

    // The category must exist and belong to this user.
    const category = await prisma.category.findFirst({
      where: { id: categoryId, userId },
      select: { id: true },
    })
    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    const expense = await prisma.expense.create({
      data: {
        amount: Math.round(amount * 100) / 100,
        description: description.trim(),
        date: parsedDate,
        categoryId,
        userId,
      },
      include: { category: categorySelect },
    })

    return NextResponse.json(expense, { status: 201 })
  } catch (error) {
    return errorResponse('Failed to create expense', error)
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams
    const id = params.get('id')
    const userId = params.get('userId') || 'demo-user'

    if (!id) {
      return NextResponse.json(
        { error: 'Expense ID is required' },
        { status: 400 }
      )
    }

    // Scope the delete to the owner so one user can't remove another's expense.
    const { count } = await prisma.expense.deleteMany({ where: { id, userId } })
    if (count === 0) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Expense deleted successfully' })
  } catch (error) {
    return errorResponse('Failed to delete expense', error)
  }
}
