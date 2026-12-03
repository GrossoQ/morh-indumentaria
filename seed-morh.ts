import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const productosSeed = [
  { nombre: "Chaqueta estampada Los simsons", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Minnie Azul", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Minnie Rosa", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Scoby doo", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Rugrats", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Baby joda", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Stars Wars", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Sailor Moon", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada superpoderosas", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Garfield", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Bob Esponja", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Monsters Inc", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Toy Story", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Intensamente", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Tom & Jerry", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Dragon Ball Z naranja", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Dragon Ball Z negro", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Dinosaurios", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Argentina (Mundial)", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Alicia en el País de las Maravillas", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Animalitos Veterinaria", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Ansiedad", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Betty Boop", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Capibara", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Dálmatas", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Disney negro", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Duck", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Grinch", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Harry Potter negro", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Harry Potter bordo", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Hello Kitty", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Hombre Araña", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Hora de Aventura", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Jack lila", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Jack negro", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Johnny Bravo", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Looney Tunes amarillo", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Mafalda", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Mario Bros", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Mickey", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Osos Escandalosos", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Papá Noel", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Pascal", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Perro Coraje", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Personajes de los 80", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Pinky y Cerebro", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Pokémon", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Popeye", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Princesas rosa", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Princesas rojo", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Princesas verde", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Rey León", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Sara Kay", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Snoopy fucsia", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Stitch celeste", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Stitch rosa", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Tommy Daly", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Rugrats verde", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Villanas", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Chaqueta estampada Winnie Pooh", categoria: "chaquetas", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Minnie Azul", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Los simsons", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Minnie Rosa", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Scoby doo", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Rugrats negro", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Rugrats blanco", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Rugrats lila", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Rugrats verde", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Baby joda", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Stars Wars", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Sailor Moon Blanco", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Sailor Moon Negro", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Sailor Moon Beige", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon superpoderosas", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Garfield", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Bob Esponja amarillo", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Bob Esponja rojo", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Monsters Inc", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Toy Story", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Intensamente negro", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Intensamente amarillo", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Tom & Jerry", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Dragon Ball Z negro", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Dragon Ball Z naranja", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Dinosaurios", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Argentina (Mundial)", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Alicia en el País de las Maravillas", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Animalitos Veterinaria", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Ansiedad", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Betty Boop", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Capibara", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Dálmatas", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Disney negro", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Duck", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Grinch", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Harry potter negro", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Harry potter bordo", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Hello kitty", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Hombre araña", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Hora de aventura", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Jack negro", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Jack lila", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Jonny bravo", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Looney tunes amarillo", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Mario bros", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Mafalda", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Mickey", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Osos escandalosos", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Papa noel", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Pascal", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Perro coraje", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Personajes los 80", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Pinky cerebro", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Pokemon", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Popeye", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Princesas rojo", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Princesas rosa", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Princesas verde", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Sara kay", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon stich celeste", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon stich fucsia", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Tom y dally", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Villanas", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
  { nombre: "Pantalon Winnie pooh", categoria: "Pantalones", precio: 14500, stock: 12, talle: "S, M, L, XL, XXL", desc: "Stock inicial precargado." },
];

async function main() {
  console.log("🌱 Cargando productos de MORH...");

  // Limpiamos los productos anteriores para no duplicar
  await prisma.product.deleteMany({ where: { line: "MORH" } });

  // Agrupamos por modelo para saber qué prendas tenemos
  const models: Record<string, { jacket?: any; pants?: any; cap?: any }> = {};

  for (const prod of productosSeed) {
    const slug = prod.nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const modelGroup = prod.nombre
      .replace(/Chaqueta estampada /i, "")
      .replace(/Pantalon /i, "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const garmentType = prod.categoria.toLowerCase() === "chaquetas" ? "JACKET" : "PANTS";
    const talles = prod.talle.split(",").map(t => t.trim());

    const newProduct = await prisma.product.create({
      data: {
        name: prod.nombre,
        slug: slug,
        description: prod.desc,
        shortDesc: prod.desc,
        modelGroup: modelGroup,
        garmentType: garmentType,
        gender: "UNISEX",
        fabric: "Antifluido",
        line: "MORH",
        status: "ACTIVE",
        basePrice: prod.precio,
        installments: 6,
        images: {
          create: [{ url: `https://placehold.co/800x800/E5E7EB/1E3A5F?text=${encodeURIComponent(prod.nombre)}`, position: 0 }]
        },
        variants: {
          create: talles.map(talle => ({
            sku: `${slug}-${talle}-UNICO`,
            size: talle,
            color: "Único",
            colorHex: "#FFFFFF",
            price: prod.precio,
            stock: prod.stock,
            minStock: 2,
          }))
        }
      }
    });

    // Guardamos el producto en su grupo de modelo
    if (garmentType === "JACKET") models[modelGroup] = { ...models[modelGroup], jacket: newProduct };
    if (garmentType === "PANTS") models[modelGroup] = { ...models[modelGroup], pants: newProduct };
    
    console.log(`  ✓ ${prod.nombre}`);
  }

  // 2. Ahora creamos los Bundles (Conjuntos) para cada modelo que tenga chaqueta y pantalón
  console.log("🔗 Creando conjuntos...");
  
  for (const [modelGroup, items] of Object.entries(models)) {
    if (items.jacket && items.pants) {
      await prisma.bundle.create({
        data: {
          type: "JACKET_PANTS",
          jacketId: items.jacket.id,
          pantsId: items.pants.id,
          discountPct: 10, // 10% de descuento por comprar el conjunto
          active: true,
        }
      });
      console.log(`  ✓ Conjunto creado para: ${modelGroup}`);
    }
  }

  console.log("✅ ¡Carga completada con conjuntos!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });