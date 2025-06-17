const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config()

// middleware
app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.nrp7gyz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        // await client.connect();

        const foodCollection = client.db('restaurant').collection('foods');
        const customersCollection = client.db('restaurant').collection('customers');

        // foods API
        app.get('/foods', async (req, res) => {

            const email = req.query.email;
            const query = {};
            if (email) {
                query.user_email = email
            }

            const cursor = foodCollection.find(query);
            const result = await cursor.toArray();
            res.send(result)
        })

        app.get('/foods/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await foodCollection.findOne(query);
            res.send(result)
        })

        app.post('/foods', async (req, res) => {
            const newFood = req.body;
            console.log(newFood);
            const result = await foodCollection.insertOne(newFood);
            res.send(result)
        })

        // food customers related APIs
        //* specific email er data gulo db theke jevabe pawa jabe------

        app.get('/customers', async (req, res) => {
            const customerEmail = req.query.email;
            const query = {
                user_email: customerEmail
            }
            const result = await customersCollection.find(query).toArray();

            //! Bad way to aggregate data---

            for (const customer of result) {
                const foodId = customer.foodId;
                const foodQuery = { _id: new ObjectId(foodId) }
                const food = await foodCollection.findOne(foodQuery)
                
            }

            res.send(result)
        })

        //* ekta specific food e jara apply korlo oitar API

        app.get('/customers/food/:food_id', async (req, res) => {
            const food_id = req.params.food_id;
            console.log(food_id);
            const query = { foodId: food_id };
            const result = await customersCollection.find(query).toArray();
            res.send(result)
        })


        app.post('/customers', async (req, res) => {
            const customer = req.body;
            console.log(customer);

            const result = await customersCollection.insertOne(customer);
            res.send(result)
        })

        app.patch('/customers/:id', async (req, res) => {
            const id = req.params.id;
            const filter = { _id: new ObjectId(id) };
            const updateDoc = {
                $set: {
                    status: req.body.status
                }
            }

            const result = await customersCollection.updateOne(filter, updateDoc);
            res.send(result);
        })


        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });
        // console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('restaurant code cooking');
})

app.listen(port, () => {
    console.log(`restaurant code server is running on port ${port}`);
})