import coffee from "../assets/coffee.png";
import food from "../assets/food.png";
import plant from "../assets/plant.png";
import night from "../assets/night.png";
import taro from "../assets/taro.png";
import caramel from "../assets/caramel.png";
import matcha from "../assets/matcha.png";
import tempe from "../assets/tempe.png";
import rice from "../assets/rice.png";
import biscoff from "../assets/biscoff.png";
import { z } from "astro/zod";
export const routes = [
  { path: ["", "en"], label: ["Beranda", "Home"] },
  { path: ["menu", "en/menu"], label: ["Menu", "Menu"] },
  { path: ["cerita", "en/our-story"], label: ["Cerita Kami", "Our Story"] },
  { path: ["kunjungi", "en/visit"], label: ["Kunjungi", "Visit"] },
];
export const url = (page: number, lang: number) =>
  ("/" + routes[page].path[lang] + "/").replace("//", "/");
export const business = {
  name: "Likawa Farm Cafe",
  instagram: "https://www.instagram.com/likawafarmcafe/",
  place: "Sandan, Baturiti, Bali",
  saturday: "16.00–23.00 WITA",
  sunday: "09.00–19.00 WITA",
  status: "observed",
};
export const photos = [
  {
    src: coffee,
    caption: [
      "Kopi di antara hijaunya perbukitan",
      "Coffee overlooking green hills",
    ],
  },
  {
    src: food,
    caption: [
      "Pisang goreng dengan siraman gula aren",
      "Banana fritters with palm sugar syrup",
    ],
  },
  {
    src: plant,
    caption: [
      "Buah kopi merah di antara daun",
      "Ripe coffee cherries on the branch",
    ],
  },
  {
    src: night,
    caption: ["Dua gelas latte saat senja", "Two iced lattes at dusk"],
  },
];
const category = z.object({
  id: z.string().min(1),
  title: z.tuple([z.string().min(1), z.string().min(1)]),
  items: z.array(z.string().min(1)).min(1),
});
export const dishes: Record<string, ImageMetadata> = {
  "Hot Taro Latte": taro,
  "Matcha Latte": matcha,
  "Biscoff Latte": biscoff,
  "Salted Caramel Latte": caramel,
  "Tempe Mendoan": tempe,
  "Pisang Goreng Gula Aren": food,
  "Nasi Goreng Likawa": rice,
};
export const categories = z
  .array(category)
  .refine(
    (rows) =>
      new Set(rows.map((r) => r.id)).size === rows.length &&
      rows.every((row) =>
        row.items.every((item) => Object.hasOwn(dishes, item)),
      ),
  )
  .parse([
    {
      id: "drinks",
      title: ["Minuman", "Drinks"],
      items: [
        "Hot Taro Latte",
        "Matcha Latte",
        "Biscoff Latte",
        "Salted Caramel Latte",
      ],
    },
    {
      id: "snacks",
      title: ["Camilan", "Snacks"],
      items: ["Tempe Mendoan", "Pisang Goreng Gula Aren"],
    },
    { id: "rice", title: ["Nasi", "Rice"], items: ["Nasi Goreng Likawa"] },
  ]);
