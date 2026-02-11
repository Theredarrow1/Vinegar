import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Delete existing data to start fresh
  await prisma.retailer.deleteMany();
  await prisma.parentCompany.deleteMany();

  // Create parent companies
  const amazon = await prisma.parentCompany.create({
    data: { name: "Amazon" },
  });

  const walmart = await prisma.parentCompany.create({
    data: { name: "Walmart" },
  });

  const bestbuy = await prisma.parentCompany.create({
    data: { name: "Best Buy" },
  });

  const ebay = await prisma.parentCompany.create({
    data: { name: "eBay" },
  });

  const target = await prisma.parentCompany.create({
    data: { name: "Target" },
  });

  // Create retailers
  await prisma.retailer.create({
    data: {
      name: "Amazon",
      domain: "amazon.com",
      parentCompanyId: amazon.id,
      isMarketplace: true,
    },
  });

  await prisma.retailer.create({
    data: {
      name: "Walmart",
      domain: "walmart.com",
      parentCompanyId: walmart.id,
      isMarketplace: false,
    },
  });

  await prisma.retailer.create({
    data: {
      name: "Best Buy",
      domain: "bestbuy.com",
      parentCompanyId: bestbuy.id,
      isMarketplace: false,
    },
  });

  await prisma.retailer.create({
    data: {
      name: "eBay",
      domain: "ebay.com",
      parentCompanyId: ebay.id,
      isMarketplace: true,
    },
  });

  await prisma.retailer.create({
    data: {
      name: "Target",
      domain: "target.com",
      parentCompanyId: target.id,
      isMarketplace: false,
    },
  });

  await prisma.retailer.create({
    data: {
      name: "Costco",
      domain: "costco.com",
      isMarketplace: false,
    },
  });

  await prisma.retailer.create({
    data: {
      name: "Newegg",
      domain: "newegg.com",
      isMarketplace: true,
    },
  });

  console.log("Seed completed successfully");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
