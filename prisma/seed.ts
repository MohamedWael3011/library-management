import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const ADMIN_USERS = [
  { email: 'admin@library.com', password: 'Admin123!', role: 'ADMIN' as const },
  {
    email: 'librarian@library.com',
    password: 'Librarian123!',
    role: 'LIBRARIAN' as const,
  },
];

const BOOKS = [
  {
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '978-0-7432-7356-5',
    availableQuantity: 5,
    shelfLocation: 'A1',
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '978-0-06-112008-4',
    availableQuantity: 3,
    shelfLocation: 'A2',
  },
  {
    title: '1984',
    author: 'George Orwell',
    isbn: '978-0-452-28423-4',
    availableQuantity: 4,
    shelfLocation: 'B1',
  },
  {
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    isbn: '978-0-14-143951-8',
    availableQuantity: 6,
    shelfLocation: 'A3',
  },
  {
    title: 'The Catcher in the Rye',
    author: 'J.D. Salinger',
    isbn: '978-0-316-76948-0',
    availableQuantity: 2,
    shelfLocation: 'B2',
  },
];

async function main() {
  for (const u of ADMIN_USERS) {
    const existing = await prisma.user.findUnique({
      where: { email: u.email },
    });
    if (existing) {
      console.log(`User ${u.email} already exists, skipping`);
      continue;
    }
    const passwordHash = await bcrypt.hash(u.password, 10);
    await prisma.user.create({
      data: {
        email: u.email,
        passwordHash,
        role: u.role,
      },
    });
    console.log(`Created ${u.role.toLowerCase()} user: ${u.email}`);
  }

  for (const b of BOOKS) {
    const existing = await prisma.book.findUnique({ where: { isbn: b.isbn } });
    if (existing) {
      console.log(`Book "${b.title}" (${b.isbn}) already exists, skipping`);
      continue;
    }
    await prisma.book.create({ data: b });
    console.log(`Created book: ${b.title}`);
  }
}

main()
  .then(() => {
    console.log('Seed completed');
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
