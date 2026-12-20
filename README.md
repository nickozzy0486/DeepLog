# DeepLog

DeepLog is a scuba diving journal. The main collection is **dives**. Each dive has a location, date, maximum depth in meters, time underwater in minutes and optional notes about what you saw.

## MongoDB

MongoDB is helpful
 because I can keep everything about one dive in a single document. The fields line up with the JSON that the journal sends to Express, so there’s very little to convert when saving a dive. I also like that I could add a field like water temperature later without having to update every old dive.

## How to run it

Install Node.js 22.13 or newer with npm. DeepLog downloads and starts MongoDB automatically and stores your data in `.data/` between runs. You'll need internet for the first setup.

For the default setup, leave `MONGODB_URI` blank. To use your own MongoDB database, copy `.env.example` to `.env` and set `MONGODB_URI` to your connection string including the database name before seeding. Keep `.env` private.

Open a terminal in the DeepLog folder and run these commands in order.

```sh
npm ci
npm run seed
npm run demo
npm start
```

Open [DeepLog](http://localhost:3000/dives). You should see the three sample dives that `npm run seed` added. After setup, just run `npm start` to launch the app again.

## Test accounts

Use the passwords printed in the terminal by `npm run demo`. If you need new ones, stop the server with Ctrl+C and run `npm run demo` again.

- **demo-member** can view the dive log.
- **demo-admin** can also add, edit and delete dives.

## Reflection

I wanted DeepLog to be something you could pull up after a dive, fill out in a minute and look back at later. Say you went diving a few times on the same trip and you’re trying to remember which spot you saw a sea turtle at. Knowing how deep you went probably isn’t going to help much with that. That’s why I like having a place for notes right there with the rest of the dive info. You can also see how many dives you’ve logged, your deepest dive and how much time you’ve spent underwater without adding it all up yourself.

For me, the hardest part was figuring out what happens after you log in. If I’m signed in as a member and I can’t even see the delete button, how would I delete anything? It turns out you can send a request straight to the server without ever clicking a button. So every time someone tries to change a dive, the server has to check who’s logged in and whether they’re an admin.

The logout test is what makes the most sense to me. It takes the same cookie that worked a second ago, logs out and tries to use it again. The server turns it down because the session is gone. That’s a pretty simple way to tell if logging out actually worked.
