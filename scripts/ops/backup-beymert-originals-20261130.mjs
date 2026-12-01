// Read-only historical original backup; Node.js >=22, no credentials/dependencies.
import {createReadStream, createWriteStream} from "node:fs";
import {mkdir, lstat, readFile, rename, rm, writeFile} from "node:fs/promises";
import {createHash, randomUUID} from "node:crypto";
import {homedir} from "node:os";
import {join, resolve} from "node:path";
import {Readable} from "node:stream";
import {pipeline} from "node:stream/promises";
import {parseArgs} from "node:util";

const snapshot = {
  "schema": 1,
  "snapshotDate": "2026-11-30",
  "projectRef": "vvkrtkgxplcdgxvzmrgv",
  "bucket": "cms-media",
  "expectedCount": 447,
  "expectedBytes": 737647552,
  "objects": [
    {
      "path": "concepts/d581db9c-06c6-42a5-a232-522cd3478563/4ec9395c-b010-4bf9-8542-d34cdd6346c0.jpeg",
      "bytes": 66303,
      "etag": "268b5c847b8f79415cfae4c94c4a63fe"
    },
    {
      "path": "concepts/d581db9c-06c6-42a5-a232-522cd3478563/838501e7-6620-489e-947f-a4968d8e5814.jpeg",
      "bytes": 43614,
      "etag": "e5d70bd210fcf28cf834a48d49c0d956"
    },
    {
      "path": "concepts/d581db9c-06c6-42a5-a232-522cd3478563/e5bc91d8-f006-4e2e-8002-ec55717f765b.jpeg",
      "bytes": 13874,
      "etag": "efdb6343ee77d4b29cb6f8bb6ae7127a"
    },
    {
      "path": "gallery/0589a392-ba88-4bb8-baa5-8764c6ae9d19.jpeg",
      "bytes": 43614,
      "etag": "e5d70bd210fcf28cf834a48d49c0d956"
    },
    {
      "path": "products/0545e7e4-54e0-4477-ba54-c76568855982/17f39753-930c-4907-be32-1c42b66aefe2.png",
      "bytes": 2222007,
      "etag": "2f200143b718b42cd7c6923c8b83f648"
    },
    {
      "path": "products/0545e7e4-54e0-4477-ba54-c76568855982/7583f284-a539-4749-b93d-5425a0f4e6d8.png",
      "bytes": 2295703,
      "etag": "c5780130d4af560cbbb9e55e672d65bb"
    },
    {
      "path": "products/0545e7e4-54e0-4477-ba54-c76568855982/7dbd9409-ac73-4395-9de9-b3af4e3672f4.png",
      "bytes": 2110730,
      "etag": "ef5764a9b407cea06c5d78b4eb40ce55"
    },
    {
      "path": "products/0545e7e4-54e0-4477-ba54-c76568855982/9fd8d055-fb6e-4bbf-90bf-a4a645052ad0.png",
      "bytes": 2150005,
      "etag": "f02ff2d7b2f5192320d4389b2a67bebd"
    },
    {
      "path": "products/0545e7e4-54e0-4477-ba54-c76568855982/c7832906-0cb7-49b5-91c9-00417893b2d6.png",
      "bytes": 1915631,
      "etag": "22b2f3f69b451517234bc752fc351c3a"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/07f5738e-b639-42b1-a48c-0ef785a26fda.png",
      "bytes": 1588982,
      "etag": "7555ce20b72a377bf3713fbc30fca372"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/3241307f-5a5d-4905-a60e-420a7c1ad7a1.png",
      "bytes": 1557288,
      "etag": "98044af9d10864b1d8c0c0823015f59c"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/53d03876-b6e0-481d-8e17-e4693f012fa3.png",
      "bytes": 1653875,
      "etag": "58dc027b667c955fd6438da709150ec8"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/5758e519-d46d-484a-8a27-b8312b28c4ca.png",
      "bytes": 1361623,
      "etag": "0927bb0976dab85415feabb843e0ccbe"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/61b37015-e037-4166-9338-69a742e78c28.png",
      "bytes": 1443964,
      "etag": "2b494d1d10c3d9eb24ad1f386e5985ad"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/629677e5-313e-42d0-bdb9-e6014c485b53.png",
      "bytes": 1378788,
      "etag": "7986cda3b803d9ddf5ae53a0fba2a36c"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/9dd7beaf-97df-48b7-946e-0a98320aeb28.png",
      "bytes": 1263373,
      "etag": "e00fe907d1ce14f0511f1b38095b1412"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/b0578859-a890-4edf-8277-c9be1af758d3.png",
      "bytes": 1424965,
      "etag": "e4a471c38bf22c266499a7e32acd5961"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/c07fca4b-9521-4404-9521-5d6a53ed6669.png",
      "bytes": 1492693,
      "etag": "5313dfbf9503410679b24763a3282c8f"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/c718196c-f1dd-4620-a755-42e57d83b7cb.png",
      "bytes": 1632634,
      "etag": "b401a6df45638b147113a45b929a2939"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/ccb9b495-e643-40c9-9e3c-35ead7ca6233.png",
      "bytes": 1734024,
      "etag": "c97f074cd9a63bb236cc28d949a509d8"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/d3445201-f11a-4f0e-b6d6-4b7a7a34746f.png",
      "bytes": 1482781,
      "etag": "58f4aabb442bd75ebc383438fcc44b6f"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/dd4f08e4-3bda-4af2-b9bf-5ca441834a0b.png",
      "bytes": 1480398,
      "etag": "987d684fbafbb44538209a7318f72c60"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/e40691a3-0cef-4598-a7f0-09e1f53ac0c3.png",
      "bytes": 1469232,
      "etag": "d81d4ea17de977ba181c04344e93f763"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/f527c499-62dd-4b46-aa22-ea2bed80275c.png",
      "bytes": 2339383,
      "etag": "d9e053731d8b54e57565c6cd95a38a7a"
    },
    {
      "path": "products/059103ae-8068-429a-9b3c-8712794afb06/f8387435-17c4-46e9-95eb-bde328860d04.png",
      "bytes": 1337092,
      "etag": "9d9ad59cbd9ccf4d54ffb3dbe97d7d35"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/11f2fe78-f2ac-4e25-80f3-8f44188d78a5.png",
      "bytes": 2461296,
      "etag": "4bb53fda6f19abef62a1225ec2b17ed6"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/13d5b745-cb0e-4eae-985e-2da241d97859.png",
      "bytes": 2192468,
      "etag": "1ebd58863e8e7393d738c57986ee17b0"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/180411bf-541f-403f-b023-f9e3d12da0e7.png",
      "bytes": 2419812,
      "etag": "a35261ebc584fafca282854998d690cc"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/2049d1f9-35d5-4d6d-bc12-816702eeaf79.png",
      "bytes": 2090600,
      "etag": "2b9c893cb2d6d5f38ab22409ddd62193"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/2183e767-cc59-4729-b250-5d0214e7f334.png",
      "bytes": 2015352,
      "etag": "e3c0c896c6f9b9b0661dca4c8e5dc51f"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/3a275399-6f8f-4744-a031-03369a43a06d.png",
      "bytes": 1765980,
      "etag": "9679f4257f3f93b428609183513473ee"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/4289bd58-02b8-4671-9367-1f35c6587adf.png",
      "bytes": 1934940,
      "etag": "b98a066c71c7006e64df2ab4b24e872a"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/4b9a1271-d7a6-4fd1-bdbf-65544f854376.png",
      "bytes": 2181404,
      "etag": "a4b3741be917dbd95a09d71c7b2c65d1"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/4cc007de-d649-4b82-a430-a199fc2351ee.png",
      "bytes": 2205830,
      "etag": "c41c86daa956538f73a9ac267e0ac7f6"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/6adfd05f-b9b2-4708-896f-b29509bb9092.png",
      "bytes": 1954594,
      "etag": "8a016c0f25f1c52c44812788ca5442e0"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/7252aab8-4de8-481c-8092-9a17d648d8f7.png",
      "bytes": 2284094,
      "etag": "fb65e838f22c89fc44f555165114ffd8"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/7a480aa4-52ac-43df-9a33-215ef4600b59.png",
      "bytes": 2159174,
      "etag": "5bc853e1bdeceac28e00045ea2e7b35b"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/7adadcb5-d655-40da-b8e6-85708dbd9c8c.png",
      "bytes": 1978807,
      "etag": "8ad16cae38c468e15e94d6dc92afdfc5"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/837dba4f-4d71-4a07-9325-6d902c96070d.png",
      "bytes": 2413009,
      "etag": "cb0bae3ab2fa31aabe29bff37428e716"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/85af924a-d592-4bed-b0b8-5c9f4fc99689.png",
      "bytes": 2064620,
      "etag": "d07581974c48c1ff84f9df0793fc4136"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/877cb3e3-3acc-4ab2-bf1f-93a2d987ed18.png",
      "bytes": 2231944,
      "etag": "e322023b6fec662c9433b8d9be2a4190"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/a8c0ea3a-1668-4981-9adc-afe617f19e11.png",
      "bytes": 1949026,
      "etag": "b6dae43b8f0f1ec1f955bc99269b8904"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/b338bd72-7e37-4944-8a22-cae545245251.png",
      "bytes": 2237616,
      "etag": "a0895dbb0208a49a1ac8c1d26a14eab8"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/b37adc95-7324-4cd4-98a3-cb6fd28e9316.png",
      "bytes": 1893448,
      "etag": "e23fedfa6286a91bc4b25ed5160f8bf5"
    },
    {
      "path": "products/0b6c1660-7954-4290-870e-de2b828dfd24/b702023b-c3ee-4250-880a-aaa9a39841f7.png",
      "bytes": 2126573,
      "etag": "5428e9c2ee553012a60b284abaded68b"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/0a854959-b697-4c92-a86f-4455dcf88b99.png",
      "bytes": 2377563,
      "etag": "ecfbccbfe9922badb5ef8d15054f8936"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/17b9168d-2f09-45d9-836e-509e241b4646.png",
      "bytes": 2001322,
      "etag": "a48497e0fac840e77188eb215d19c05a"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/1c5589de-b267-429e-8ba2-a79804124ad1.png",
      "bytes": 1814275,
      "etag": "95a1ab5591d438da80e4a7a248dede98"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/1ffa48a7-f2dd-469b-b8f5-ea01337822d9.png",
      "bytes": 1762118,
      "etag": "42bbf555617ca9b0d3b8664478554799"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/38179ae9-07e0-4594-9ba7-7e860d890e3b.png",
      "bytes": 1842991,
      "etag": "b991282ef02e98dbb7c2f422afd3585a"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/42888699-d3ca-42c0-b217-2c7a39141dbb.png",
      "bytes": 2029980,
      "etag": "184cd74f85283ac301811decdc89f008"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/51a6eed5-5dfe-4ae9-8091-30ec985176a6.png",
      "bytes": 2042985,
      "etag": "1513e2b94dc6434364bfc6a4bc380204"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/531488f3-1c95-4185-91b1-a747dea54e18.png",
      "bytes": 2007262,
      "etag": "bca565cac5bd889477560cac71aa7eb1"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/57336b34-d5bf-41e3-a540-11cff2faf1d6.png",
      "bytes": 2143320,
      "etag": "06e427be5bd35b7a00768adc86c48e83"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/5832e6e3-942c-4f9a-b59b-f91a92b1e515.png",
      "bytes": 2193850,
      "etag": "4c69bfa7f44c024d28ff9a55c5e205bd"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/5a06937b-d3d1-4532-bbe3-1573930184f8.png",
      "bytes": 1651963,
      "etag": "8c3794e40b5dc7f36e3c7447d35412a7"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/73bd664c-86f9-47d7-81fb-21b50b87169f.png",
      "bytes": 1899624,
      "etag": "84714d5f0696941347905f1686080700"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/7722cca5-bb2d-4aa5-a2b8-4c2567bf8256.png",
      "bytes": 1695841,
      "etag": "87b00603a831a060832e282c339e6c7c"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/77d9764c-7596-42b1-abc1-7666b136a9f2.png",
      "bytes": 2336639,
      "etag": "553abac97b213d1fbc06253e16e8b712"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/7fbf1a64-f262-4d95-a4ab-05347b4230b6.png",
      "bytes": 1866980,
      "etag": "bbf659e99d3c0fe43c5eb02a1ed134fa"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/87be6da3-aa63-4307-9491-8c216a11ea80.png",
      "bytes": 1925384,
      "etag": "3c8b2a973a004b1cf5be9f88afe6e4ac"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/8b9c5bb2-24ec-4ef3-a990-521f8d4b9508.png",
      "bytes": 2249685,
      "etag": "b7a641798cabcdb77aaacccd3590d7dc"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/8f3fee5d-5e83-4be3-9571-80969498093a.png",
      "bytes": 1690070,
      "etag": "b8431a09c30cbbd1f49f7ccb38505b21"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/9494e476-472e-46dd-b20f-566769de13c8.png",
      "bytes": 1877951,
      "etag": "664a8fd394c5755e25a8c7b29c07cfca"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/99b20fe4-8305-40ce-8be3-32abc5c02a38.png",
      "bytes": 1886638,
      "etag": "434e6a28d867f7c2078c468e4aad33ac"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/9aa25a96-6050-47a4-88d9-3ed5b8e699e2.png",
      "bytes": 1884168,
      "etag": "e08b290021281fc425e779c80816b4a6"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/a44e6ebe-0e5d-4c18-adf0-358425857ad4.png",
      "bytes": 1911668,
      "etag": "e97ae418e9aad3eaf371d64e41508ae3"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/a9d424fb-1c21-4ee5-aba9-75360bddd904.png",
      "bytes": 1721710,
      "etag": "2fb1ebe033320c72e92322ca6068807e"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/b40f5108-3f22-4a85-9a64-a074606feb42.png",
      "bytes": 1794542,
      "etag": "a54fd6d9e9fdc0efa70bd2d9af45673f"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/b96165e8-608d-4fd6-9967-b6ebcbd19060.png",
      "bytes": 1779967,
      "etag": "2eee4a1e778f5616e3881b1d7331db25"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/c5bd3e0b-72df-4e07-9735-76791959ae69.png",
      "bytes": 1889849,
      "etag": "b3df8fe39b779f68399744b9568d6439"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/c95b8924-28c6-4c86-9417-af3110381baa.png",
      "bytes": 1846550,
      "etag": "a556e5f86134ab6dfaaeee7b953d75c8"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/cb02535f-e5fa-40f1-afe9-cc86d80e62f9.png",
      "bytes": 2014582,
      "etag": "691ac39705596470a793fed36f2f2bc4"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/ccb7cd68-fd63-46c3-b0ef-3955991e6d08.png",
      "bytes": 1838449,
      "etag": "2f85c4edf0b52360f4d99a933ea119bb"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/d3ac8cd9-9520-45a4-81ef-b252938cfe37.png",
      "bytes": 1821183,
      "etag": "fcef187d461bdb36504d9312ac03a3d9"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/ee8cb58e-b5f6-4406-a734-8a544a4913c8.png",
      "bytes": 1765896,
      "etag": "8a45a68813bcb0a15ac02bdea35bac9c"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/f5a5b154-4af6-44d8-b41f-582732339103.png",
      "bytes": 1728277,
      "etag": "63f39bab4c771faff38778fd49648556"
    },
    {
      "path": "products/127e266f-8a9d-4e89-835f-fb4b9e224c4d/f7fa0ad7-dc99-41d2-ad86-9eae3c17c1b1.png",
      "bytes": 1859745,
      "etag": "6e05862cdb16ff37862c567658398f05"
    },
    {
      "path": "products/13e237c1-45e9-40c1-b4c0-19f1b00a8fa6/11f9ce04-a762-4779-bf0e-2524197bf5a8.png",
      "bytes": 1635744,
      "etag": "9930d263ea31f52f4613c116a5210349"
    },
    {
      "path": "products/13e237c1-45e9-40c1-b4c0-19f1b00a8fa6/22763d14-8291-47ec-8559-c90e31d37c02.png",
      "bytes": 1327744,
      "etag": "43e7c9d70cf5821fdc52e9d64f3dc7df"
    },
    {
      "path": "products/13e237c1-45e9-40c1-b4c0-19f1b00a8fa6/26343c6a-c7fe-47aa-a302-b71b0423ddd1.png",
      "bytes": 2115225,
      "etag": "ca8fb7fa3e900462b427c019031e6a06"
    },
    {
      "path": "products/13e237c1-45e9-40c1-b4c0-19f1b00a8fa6/2ea732ff-356f-4ce2-a2b5-597464682dad.png",
      "bytes": 1440153,
      "etag": "34ade80e844dccabf380972ba022df6f"
    },
    {
      "path": "products/13e237c1-45e9-40c1-b4c0-19f1b00a8fa6/bb56b593-a7fe-47b6-80f3-a35a1581c3b4.png",
      "bytes": 1739644,
      "etag": "ea2ae86d643958d40a7c23898b88595a"
    },
    {
      "path": "products/13e237c1-45e9-40c1-b4c0-19f1b00a8fa6/de53f7ea-37f6-4e82-ab39-79855a9cb4cb.png",
      "bytes": 1424532,
      "etag": "a685cb7bd221ae577cf19287dbc6a39d"
    },
    {
      "path": "products/13e237c1-45e9-40c1-b4c0-19f1b00a8fa6/f2b94e02-2dca-4f3f-b62e-de5c958d4c0a.png",
      "bytes": 1455875,
      "etag": "ed1f8daa9aa279107a4db492aaa68872"
    },
    {
      "path": "products/1cf2b329-1fee-474c-b4e4-161d5016c761/36471bc7-de3e-4e24-ac30-0066e2902e2f.png",
      "bytes": 2251419,
      "etag": "ae3dfa5f410674ddf5feb5d5baed18fb"
    },
    {
      "path": "products/1cf2b329-1fee-474c-b4e4-161d5016c761/881c91d4-b9d1-4b87-a00e-2ae7fea29539.png",
      "bytes": 1754446,
      "etag": "eba39c669af5a43d00b161a2a751e60e"
    },
    {
      "path": "products/1cf2b329-1fee-474c-b4e4-161d5016c761/fa39a4f4-8a41-4f6a-824e-5b44fd6460d1.png",
      "bytes": 1764572,
      "etag": "aae2a41335be7f734fb0e32b5e446d64"
    },
    {
      "path": "products/205cdcb5-aa8b-47fc-b7fd-f101b911dc46/18f49d9c-d30f-494e-ab63-c24cd210ec94.png",
      "bytes": 1733944,
      "etag": "5adaa5492765be537feeddfca204c80d"
    },
    {
      "path": "products/24f6cec0-b4f3-4d6b-bc49-a48abeafd5fb/3c66bd18-1203-43d3-b6d4-e183a84d38d5.png",
      "bytes": 1419127,
      "etag": "481076318770c42a31741ab66727fd15"
    },
    {
      "path": "products/24f6cec0-b4f3-4d6b-bc49-a48abeafd5fb/829790a6-65b5-4914-96a3-5265ee918c4b.png",
      "bytes": 1435146,
      "etag": "4325d4417fc99a96db2e593afa30c839"
    },
    {
      "path": "products/24f6cec0-b4f3-4d6b-bc49-a48abeafd5fb/c229a341-aea5-459b-a43a-a5f71f2ffed1.png",
      "bytes": 2174121,
      "etag": "8e807edcb827a36d42cbfde23f323e7b"
    },
    {
      "path": "products/2b5dfc1f-0870-429c-a322-dcda3a54937d/2cab501e-85b4-4864-8f49-bd8bd906889d.jpg",
      "bytes": 359658,
      "etag": "592b969afb672024f8110cf14722a20e"
    },
    {
      "path": "products/2b5dfc1f-0870-429c-a322-dcda3a54937d/4ec4824a-529d-4ffb-bb61-c301468c03c3.jpg",
      "bytes": 436678,
      "etag": "ed1892c45f8fff3823a8668ef724cebb"
    },
    {
      "path": "products/2b5dfc1f-0870-429c-a322-dcda3a54937d/5f426cda-854a-413d-bc4e-800b0139140d.jpg",
      "bytes": 401435,
      "etag": "466e242797865ec8ad96260d57b143e2"
    },
    {
      "path": "products/2b5dfc1f-0870-429c-a322-dcda3a54937d/65a832d8-8e42-4a4e-8696-fba038c23a84.png",
      "bytes": 1729827,
      "etag": "170013515686cf8ab00a557cc13b91f3"
    },
    {
      "path": "products/2b5dfc1f-0870-429c-a322-dcda3a54937d/8cd586d3-b638-4ef7-8cd3-f770f2fb34c1.png",
      "bytes": 1659684,
      "etag": "2833065049638ba1a54b7b7fc23fc59e"
    },
    {
      "path": "products/2b5dfc1f-0870-429c-a322-dcda3a54937d/b645a60f-0ee8-4318-8858-43d2f7f2d6b7.png",
      "bytes": 1694489,
      "etag": "62b42a1f2a6bf926ff41198d2779486b"
    },
    {
      "path": "products/2b5dfc1f-0870-429c-a322-dcda3a54937d/b6cca2f1-07dc-4040-aae8-f95a21c0af80.png",
      "bytes": 2138096,
      "etag": "f18a07e9640665900afdc4c324ff11fd"
    },
    {
      "path": "products/2b5dfc1f-0870-429c-a322-dcda3a54937d/b953e372-e807-49e1-8524-75de216d2400.jpg",
      "bytes": 425446,
      "etag": "0d9bb0bd2f2fa257517d4d2108f4425b"
    },
    {
      "path": "products/2b5dfc1f-0870-429c-a322-dcda3a54937d/fa774c86-6251-466a-8cc7-f683c34b3d28.png",
      "bytes": 1416900,
      "etag": "08476dfb979a62d8578908490345e627"
    },
    {
      "path": "products/2b5dfc1f-0870-429c-a322-dcda3a54937d/ff514e9c-6d53-4b01-8519-ceac944d52d5.png",
      "bytes": 1558346,
      "etag": "03f725425afe2d7509a2f2796bd385d6"
    },
    {
      "path": "products/31f624e6-114a-4787-baf7-7331c1179797/20601c6c-d739-4fc8-837d-732103f6f62b.png",
      "bytes": 1814082,
      "etag": "b2e838d5a0a6843e01b741b649b2ee72"
    },
    {
      "path": "products/31f624e6-114a-4787-baf7-7331c1179797/aa69d59e-1d55-4e8f-b934-5dab6a029463.png",
      "bytes": 1579322,
      "etag": "8acb6335a30995791db9faa269a7d744"
    },
    {
      "path": "products/31f624e6-114a-4787-baf7-7331c1179797/f1e8ec99-4173-490f-bda2-70a7eaa56a22.png",
      "bytes": 1572591,
      "etag": "2414e3975b6e298538bd14e0e3189c4d"
    },
    {
      "path": "products/31f624e6-114a-4787-baf7-7331c1179797/f9c97e80-aa65-42c4-beb6-74754a012658.png",
      "bytes": 1620701,
      "etag": "4a663ead885fcbb687c41de2a9032239"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/0a496692-dd35-4d9e-89c0-1c53217dbac3.png",
      "bytes": 2265120,
      "etag": "88b3e78456776c505f0369d24b7914e0"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/16c97354-a9e0-444e-816c-f25dacb71143.png",
      "bytes": 2157693,
      "etag": "56915c6b35ed0d9e3edbc1458927c0c4"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/30a1f44b-d2f0-4a2c-8bbe-c8e35076aa24.png",
      "bytes": 352707,
      "etag": "abe4019e30cca8a4c817c16ab531c7f6"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/4180c04a-0a16-42ba-a28a-2055ec035350.png",
      "bytes": 2428987,
      "etag": "9a4c79fcd238ebcc640509dcd0f5989f"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/45882735-6464-4ac3-a525-0803132eaa02.png",
      "bytes": 1650698,
      "etag": "2739fc293631ff9810886d8e249c4d36"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/4d96d242-7ea0-4c88-9fcd-2b2b47499655.png",
      "bytes": 1634773,
      "etag": "03d2acc63fa4a7c094f5b9cf270a5dd8"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/569bf9f0-9105-4029-b12c-a6b32eba5c56.png",
      "bytes": 1577303,
      "etag": "38ebd8805107dd267e30b6342ce671de"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/89b6d289-a6d8-4286-91a1-9ec09bfba518.png",
      "bytes": 2090387,
      "etag": "160bcbf90a58b2a033775eec58626ba1"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/95a1f969-a835-4958-8d39-43436604c62c.png",
      "bytes": 1821028,
      "etag": "29015b23a367295d3db9006e570171de"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/aa307891-1783-4b76-b999-bf52354676b4.png",
      "bytes": 1689094,
      "etag": "49403a52d5cc792f2924a9d3309ac543"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/b8fc0828-27a9-40fc-808b-4b0fb83dce41.png",
      "bytes": 1949309,
      "etag": "0ef507006414220782e0b0b702ce52a0"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/c0a94666-9547-45f1-9a70-58c5567beaa4.png",
      "bytes": 2446819,
      "etag": "bf280b948f554a6c46bfae25d90186d7"
    },
    {
      "path": "products/32608e18-1a16-47ec-8f68-5fac14e8b733/d034dbb2-6da1-420a-9564-4e3454a8152c.png",
      "bytes": 2063098,
      "etag": "e7bd011671a21d9dab943e8fcdf6e5ed"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/06c959d2-9fc3-4bc9-b8ab-195673cb80ea.png",
      "bytes": 1830453,
      "etag": "ddc4bff577da8a167f2e21a329cf83dd"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/06d58654-f116-454e-9983-83661a16c5cb.png",
      "bytes": 1718379,
      "etag": "7192568cea039ca47d84ddaf77cdb89c"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/0786a09b-f077-4e7c-8bb3-4d26ed6e6cbe.png",
      "bytes": 1979432,
      "etag": "9a5b220b1c03f6385db6625e0661eb06"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/0cc766df-9381-4d9a-b589-1d054dac97a6.png",
      "bytes": 1870462,
      "etag": "5c5bd5083368ff81763a79e986adbd0e"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/0dbf09fb-5d2c-4d63-a090-265f97f5439d.png",
      "bytes": 1722833,
      "etag": "97aaf9f1daa834160436837695fee3df"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/0eb4c23a-b91e-4fa0-b0cb-915e1ec5ae4c.png",
      "bytes": 1630442,
      "etag": "6748e899afae82baf23e3f51c048c80f"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/10b145f1-05dc-4224-9ccb-69f15e6ef52f.png",
      "bytes": 1755683,
      "etag": "29a0327a5b8e46041e6559e7d37224a5"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/19acb6bc-98d5-498f-8a09-a1699ad79f9c.png",
      "bytes": 1792321,
      "etag": "acd8bda073e67022082033fca5a85740"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/1a86d94e-4070-4a8e-9ad0-92f45f78bdf5.png",
      "bytes": 1631597,
      "etag": "6e7c62cc87748ea8ad2f2bec396c0f6d"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/1cc9ea57-1200-421b-8c16-a3d292ed796b.png",
      "bytes": 1742269,
      "etag": "d87e750cd6ec776481c2c533e6ac17aa"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/254acb03-ea58-43a0-9dac-7a0b41614db6.png",
      "bytes": 1770911,
      "etag": "949dc620381ee694c8a28240805f01b3"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/265bcfac-2135-4c4f-8c5b-258bb924cbc2.png",
      "bytes": 1795510,
      "etag": "06dcfe7a098f3b9dc38543e1e75235d5"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/37b3c63b-4e41-412e-836c-44bda80ccc78.png",
      "bytes": 1742269,
      "etag": "d87e750cd6ec776481c2c533e6ac17aa"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/5326c697-68ce-4cf4-975a-17fe1d81f3c2.png",
      "bytes": 1558708,
      "etag": "6e36f6f5f9ad91e9bdb176303c3687e8"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/b6c9fce7-c0ff-403b-a5e7-b3304e6fc2e8.png",
      "bytes": 1868583,
      "etag": "a9ac9d8ee5b62932478749b22e9c1055"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/cbdb4af2-b18c-4512-acc7-3e7aa34790ac.png",
      "bytes": 1629395,
      "etag": "bb904fb4b298af48c032e3cf944aa0c0"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/cd9cae03-e29a-47b1-8cd0-2355d8e17196.png",
      "bytes": 1782473,
      "etag": "6cfec509afd3ea31909c8d116e6470ef"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/d2fb2135-358d-4a3c-9073-a44c38852ff8.png",
      "bytes": 1659087,
      "etag": "8a9a531a343abf8acbab126ca2f47c83"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/d5188c96-7b32-4cfb-85f0-7dccc58312c8.png",
      "bytes": 2326733,
      "etag": "f3767465d605c890fd779064a3b5bafc"
    },
    {
      "path": "products/372b3fd3-4b0c-4bac-8c65-b031cf71e9a6/e5d485ce-a4bd-44fe-a532-2ac5abc51144.png",
      "bytes": 1915012,
      "etag": "f5ffb3d8b91ab169bbecd52056e5bd37"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/04cba5b0-6ee5-46db-b3a5-8fc754dfc859.png",
      "bytes": 1334710,
      "etag": "53bfdbf43d449599925fb29a746c69ba"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/0792b978-4f3e-4af6-a94a-f118d020ed77.png",
      "bytes": 1273120,
      "etag": "5f78c95f6ea32d12e6c794e5eea3188d"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/090bf93c-478e-4cc8-adf8-4567343ac60e.png",
      "bytes": 1329250,
      "etag": "5a507ed41e3edc61569c4fa8953a4435"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/173b01d1-3c61-45f4-918d-57ccb56299ed.png",
      "bytes": 1225446,
      "etag": "95580df747a1fbe67869522deb21785a"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/2554314d-a600-433e-abfa-dfac1a312a51.png",
      "bytes": 1279542,
      "etag": "0cbed735031a7ef6b54f5ba055b7cfb5"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/25997aac-71ca-4a44-a81d-4b7856ee5f7e.png",
      "bytes": 1523566,
      "etag": "a186f0dd2c9f5114bd22dfccf5c6c94a"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/28fd4f83-b5fa-4af7-8194-77ccd6444651.png",
      "bytes": 1546409,
      "etag": "6890fc565dd5fd0aba477a54be58e958"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/6c4b7fdd-e153-4031-b858-33997740c440.png",
      "bytes": 1223546,
      "etag": "8a6687af7e8ea72ff6c7580240619740"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/6d610324-e70f-4440-99f9-3b0620a6f1d5.png",
      "bytes": 1297264,
      "etag": "84463d1c6cba895891d252075fed9f82"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/702dfae5-c16a-47de-9527-4aa546f65e01.png",
      "bytes": 1186228,
      "etag": "d451cc22e6e07db28917e65952ed2d75"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/71c008fc-eda5-44b4-b105-f8a0f0b91ab7.png",
      "bytes": 1401029,
      "etag": "020a5469c01c119040997fa7199afaab"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/73b573e1-6d10-4e9b-9034-cb0e09368eab.png",
      "bytes": 2175686,
      "etag": "6e9d021f1f31845b85f1a7e328f1bb62"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/79c40c4c-24e7-4cec-8a26-5e692b21add0.png",
      "bytes": 1292660,
      "etag": "1035baf325a9f20f1d1a823545cdd71f"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/7a2b1292-65a3-4075-bcf7-aca5f4af90f0.png",
      "bytes": 1520170,
      "etag": "16b100f097dca81152b5fae0b15f2821"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/9ec00a0b-eaac-4736-ae5d-c82cc835275e.png",
      "bytes": 1412796,
      "etag": "a4b34771848154a95a69c2247cf9adad"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/a74cceb9-d024-4d0a-b519-8411298ffe81.png",
      "bytes": 2139911,
      "etag": "a9791bbe04b1a7ec3aa551d446e92e2e"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/b12184ec-e80d-4400-83d3-0a8abd7de582.png",
      "bytes": 1352607,
      "etag": "71953d40d2230faba58b4c6cb34fce31"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/b81bc82f-46c8-44dd-9252-d82798dd5bbc.png",
      "bytes": 2083088,
      "etag": "367e2644d25408cd2ff6b62cd1f0a6ee"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/c03c6493-c800-4d53-99fc-52ac4bbb3ca9.png",
      "bytes": 1235663,
      "etag": "c633db75f79c31d9dc5606f4eba1b33b"
    },
    {
      "path": "products/3acdb765-e264-46c2-90ba-e10b0dc419ae/c8d359d8-6ca2-40a4-beae-ddcc7e545326.png",
      "bytes": 1186228,
      "etag": "d451cc22e6e07db28917e65952ed2d75"
    },
    {
      "path": "products/3e290365-6496-43ec-a8aa-7599c77c7885/211f8ed4-41b2-4bae-9dac-a8f3a39f5fa7.png",
      "bytes": 2002315,
      "etag": "1e91d4285a5ff55f9dca54c407e5b777"
    },
    {
      "path": "products/3e290365-6496-43ec-a8aa-7599c77c7885/a5c25457-6f2a-4485-b01e-7e6cd44faf97.png",
      "bytes": 1723203,
      "etag": "471b7842cecd3c0fff8fcf8267d379ec"
    },
    {
      "path": "products/3ea7f4ad-c11c-472f-b02f-cdeedbb67616/0e02b7a7-ff4c-45e4-b3b0-d16fb6498d25.png",
      "bytes": 2102610,
      "etag": "0816adc3682f2071c86bf2ecb94d7a57"
    },
    {
      "path": "products/3efc3ad2-9f51-4053-84b5-a431720ea9c7/19438bd9-3be6-4b64-9ace-d84fc1a97be1.png",
      "bytes": 2534092,
      "etag": "4ad9ec997c12c5828b2f7659d4e7ac64"
    },
    {
      "path": "products/3efc3ad2-9f51-4053-84b5-a431720ea9c7/26d43617-9c54-4099-9137-adb90f75b4cb.png",
      "bytes": 1361899,
      "etag": "044b009c0db0ac96c960e48ec7e3dece"
    },
    {
      "path": "products/3efc3ad2-9f51-4053-84b5-a431720ea9c7/672e0adb-55a6-49a0-9893-3d023e41deac.png",
      "bytes": 1292484,
      "etag": "4346ebd2ec45274f94b37c115eff322f"
    },
    {
      "path": "products/3efc3ad2-9f51-4053-84b5-a431720ea9c7/6d6022c5-e763-46ae-a396-1617a4ec5ccc.png",
      "bytes": 1540923,
      "etag": "b9806a5d867e29d3b802b3dfcfbefa1f"
    },
    {
      "path": "products/3efc3ad2-9f51-4053-84b5-a431720ea9c7/95096e92-5c95-4ae0-a5ae-37bbaea1d023.png",
      "bytes": 1786641,
      "etag": "d72a5328ccd41bcdee33233a0a8b2c1d"
    },
    {
      "path": "products/3efc3ad2-9f51-4053-84b5-a431720ea9c7/cbf8d6e7-0898-48c8-bbf4-988ae60ad019.png",
      "bytes": 1368667,
      "etag": "bd3b3a5c74f6eee86d05e8ee8d75d1ee"
    },
    {
      "path": "products/3efc3ad2-9f51-4053-84b5-a431720ea9c7/e25cf02b-2287-4740-8c3f-90033803e6a0.png",
      "bytes": 1597398,
      "etag": "0c3b15e2a11904965eecfa8092b3605f"
    },
    {
      "path": "products/3efc3ad2-9f51-4053-84b5-a431720ea9c7/e73d4ac3-8073-4d0c-9c67-83632217bd6e.png",
      "bytes": 1898019,
      "etag": "192aa95d5e71144aca3c20b18d7f331a"
    },
    {
      "path": "products/3efc3ad2-9f51-4053-84b5-a431720ea9c7/f392239b-8809-4ffc-af6d-b264fb65c040.png",
      "bytes": 1929621,
      "etag": "bee1ac0d78a89584d90d3c7e2cda14e0"
    },
    {
      "path": "products/407cfa30-d134-438a-b311-384a8161419a/10229471-e8d5-456a-8567-fc72cc27735c.png",
      "bytes": 1826864,
      "etag": "e61e6c7c8ff5cf0ec285fa3c2e400f82"
    },
    {
      "path": "products/407cfa30-d134-438a-b311-384a8161419a/1315e59c-2868-4686-ac69-b4f7053ceceb.png",
      "bytes": 1380963,
      "etag": "5aa2a6c896410f250a63d750207df593"
    },
    {
      "path": "products/407cfa30-d134-438a-b311-384a8161419a/16cb391a-686b-4405-b96f-e2a32dfc2a38.png",
      "bytes": 1507993,
      "etag": "dd115fb9e6bc9c1587e35e744bc41984"
    },
    {
      "path": "products/407cfa30-d134-438a-b311-384a8161419a/32390503-81dd-48a4-91d4-5b374f550985.png",
      "bytes": 1321473,
      "etag": "4b6cfc2188019c1735ba814cc7a74bca"
    },
    {
      "path": "products/407cfa30-d134-438a-b311-384a8161419a/419ff5c9-6f73-4161-afb9-8897ae9b4296.png",
      "bytes": 1752323,
      "etag": "94aca98b6e0caa541d2c6f947f7d198d"
    },
    {
      "path": "products/407cfa30-d134-438a-b311-384a8161419a/52a18485-053d-44c1-b837-00dc0d2a23b7.png",
      "bytes": 1317173,
      "etag": "9f19c1de3fa7c3d0f27b3b6749919e98"
    },
    {
      "path": "products/407cfa30-d134-438a-b311-384a8161419a/5dc35eb9-945a-492f-9fa0-1b3ca25405a2.png",
      "bytes": 1708405,
      "etag": "166c45fe4b0758c4abb2d35f774ed666"
    },
    {
      "path": "products/407cfa30-d134-438a-b311-384a8161419a/9ab7df75-0b53-46f7-abf7-9df9517c3dce.png",
      "bytes": 2134018,
      "etag": "02bfb2a960ba970de5e35b8e7bf98ab4"
    },
    {
      "path": "products/407cfa30-d134-438a-b311-384a8161419a/d5f7269d-0ae7-4385-9f48-b46ca190338e.png",
      "bytes": 1430508,
      "etag": "a78d0063ad68a3da129b816893f4ba27"
    },
    {
      "path": "products/407cfa30-d134-438a-b311-384a8161419a/f60506e2-d6b7-4897-9ff4-3b64a14c1bc8.png",
      "bytes": 1524669,
      "etag": "36aebb3d7657be8001bb0dbe832c03a3"
    },
    {
      "path": "products/4659bca3-d7e7-4426-9ccb-79a8ac643d93/65b50653-96da-4b4e-9587-ef451c38156a.png",
      "bytes": 1686765,
      "etag": "08a600e920ca781a77c2f18b96dd8a8f"
    },
    {
      "path": "products/4659bca3-d7e7-4426-9ccb-79a8ac643d93/bff5a9cd-a04c-4720-9afa-e3013ba593bf.png",
      "bytes": 2091785,
      "etag": "bf47c4484476f6735ef9e6f3697f1474"
    },
    {
      "path": "products/478c789d-0cab-4c10-a0aa-0cf6183f87bd/03415944-fae2-46ee-a325-f431a38f7e65.png",
      "bytes": 1802326,
      "etag": "0ed120b5ea2b1dffbc4fe0b285f71269"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/02f7a0e3-8a63-406b-a66c-bc56836b3947.jpg",
      "bytes": 147486,
      "etag": "c9223ecfdb50631a913079a18d90b28c"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/1aed3d0e-4b3f-4af0-bb49-646be1c19635.png",
      "bytes": 2074369,
      "etag": "d6a6910c964195988d2a0897c9361f2c"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/3415c489-ef89-45e7-ae58-73ab4e8c89b6.jpg",
      "bytes": 187041,
      "etag": "c20337810bc96f025a701310f0ede5d3"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/396ced4a-1f2d-4d9b-8db8-fbb1e32a5ad6.png",
      "bytes": 1522859,
      "etag": "59bac5d913d99e6e618a6cae870c3e27"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/3f6d9c11-1639-45dd-965c-599a31133cf0.png",
      "bytes": 1540634,
      "etag": "acc5a5559ea82362d00875dcd574dd9a"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/457f028e-b774-4a21-8a74-cfdbc418305f.png",
      "bytes": 1706633,
      "etag": "61a88026198ea41a619c3c7da9c9f11f"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/610a280a-7f25-4dad-9ee5-0527c151f8ee.jpg",
      "bytes": 107331,
      "etag": "e14fe0d399ee97eb80309fb9e2965960"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/838d0009-edf5-4bdb-8e9f-1bec0243e3aa.jpg",
      "bytes": 141513,
      "etag": "25cd63348fb33a67b1d3985aa09d8ff7"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/8ac0fd08-37e2-4bb9-95e8-ba652c3ef1b2.png",
      "bytes": 1900194,
      "etag": "33808acec2e89a20bf2d136ea842794e"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/92f35e4c-fd0b-4117-a88c-ffd0c0bdd244.jpg",
      "bytes": 189589,
      "etag": "7cc08c86d5eee41cfb52d09882d401d0"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/9661ecc6-b8c4-4eda-81df-80f5057c9343.jpg",
      "bytes": 122156,
      "etag": "54685107d701d965f6ae8a7b9b973563"
    },
    {
      "path": "products/4ea0d2bd-a5fc-4831-aeeb-cceba04a1764/f303e56d-6280-4d75-9f8b-1d2d2fd33e79.jpg",
      "bytes": 181652,
      "etag": "7516b488cb9f2fe56a7fb4a67b521e2d"
    },
    {
      "path": "products/5e75270d-834e-4b79-9fc0-ca7724ab540f/4598b8cd-749d-458f-9a75-bf039dd39d78.png",
      "bytes": 1483719,
      "etag": "362f0f70420a21632d1a414865306eb3"
    },
    {
      "path": "products/5e75270d-834e-4b79-9fc0-ca7724ab540f/504dd63a-3265-423f-8ee9-8d1dc4e1569b.png",
      "bytes": 1296587,
      "etag": "5622ea3d9958c2b87c771df67deaacec"
    },
    {
      "path": "products/5e75270d-834e-4b79-9fc0-ca7724ab540f/9aab5134-9fd7-4980-ac18-94cea81d550b.png",
      "bytes": 1503216,
      "etag": "020dfcc4b4623d7b73ec6a5f239edab8"
    },
    {
      "path": "products/5e75270d-834e-4b79-9fc0-ca7724ab540f/d0d1df3c-1cf5-4a03-9136-7bc38d618348.png",
      "bytes": 2308922,
      "etag": "418e00cacdbe231d7cbabb5b6a3ae3d3"
    },
    {
      "path": "products/5e75270d-834e-4b79-9fc0-ca7724ab540f/d1a07cd9-abf8-48e3-90bc-a29c44ee35f6.png",
      "bytes": 1699427,
      "etag": "4543ef88c11a479b59d9649058269e61"
    },
    {
      "path": "products/5e75270d-834e-4b79-9fc0-ca7724ab540f/e21ad57b-6634-4966-81f6-a1e6672c22e8.png",
      "bytes": 1507297,
      "etag": "8d8c86b06a0f9dc54235faa74bd2be94"
    },
    {
      "path": "products/5e75270d-834e-4b79-9fc0-ca7724ab540f/ecf65889-9f95-4dd5-9486-6839c34d3f80.png",
      "bytes": 2224449,
      "etag": "31e5ce2bf97ae912cbd23967c55e3299"
    },
    {
      "path": "products/5e75270d-834e-4b79-9fc0-ca7724ab540f/f76a836e-3247-42de-a0d0-18dab752c586.png",
      "bytes": 1792827,
      "etag": "c2b24c2889939dbfb8ec6aff2217e3c4"
    },
    {
      "path": "products/5e75270d-834e-4b79-9fc0-ca7724ab540f/fac38aea-5b6d-45c4-bcb7-64834cae17e7.png",
      "bytes": 1343172,
      "etag": "23a7ddb42609e07fd970e30e41393106"
    },
    {
      "path": "products/66727f6c-e831-4626-896a-849d255c55cc/011353f1-6a23-4cad-ac4d-d135c3d7839d.png",
      "bytes": 1980345,
      "etag": "6baf1df4e8085e63eb3d9200a6b1fe53"
    },
    {
      "path": "products/66727f6c-e831-4626-896a-849d255c55cc/103fca3a-47de-4b92-aefb-948a767fa0e7.png",
      "bytes": 2083980,
      "etag": "8e0367fddd0527342496fef26ef2a038"
    },
    {
      "path": "products/66727f6c-e831-4626-896a-849d255c55cc/33dd8797-4730-4c6b-b683-d112e4aa8e21.png",
      "bytes": 1669598,
      "etag": "31dda670ecbda1037dfef897f5c4e92f"
    },
    {
      "path": "products/66727f6c-e831-4626-896a-849d255c55cc/41c84d0d-1d55-4f6e-9aec-5bc03a025c34.png",
      "bytes": 1741682,
      "etag": "ce488c8f2f42da530482199863bf794d"
    },
    {
      "path": "products/66727f6c-e831-4626-896a-849d255c55cc/b3bdeacc-16df-4e1b-9ecc-321cad18d982.png",
      "bytes": 2236189,
      "etag": "7a0443a9247c86817885cab9e78f02b1"
    },
    {
      "path": "products/66727f6c-e831-4626-896a-849d255c55cc/bbba999e-6d07-4dd5-912a-8190a82e9fce.png",
      "bytes": 1706143,
      "etag": "8194e731e6a21b84eee3b317e1009e6e"
    },
    {
      "path": "products/66727f6c-e831-4626-896a-849d255c55cc/c52e6eb6-2409-4ec0-9471-18c9425b53d0.png",
      "bytes": 1995049,
      "etag": "9dd77b2f6e98412f7112dbfda3293735"
    },
    {
      "path": "products/66727f6c-e831-4626-896a-849d255c55cc/d64adae2-2fea-4d8d-8ca2-75fba37cd319.png",
      "bytes": 2062408,
      "etag": "6c52b94272758c20b914f6310c45c7e8"
    },
    {
      "path": "products/66727f6c-e831-4626-896a-849d255c55cc/dee66a4f-4d4c-45e8-96a2-82a1abcfbd3f.png",
      "bytes": 2201665,
      "etag": "2b2fa8d2d554077a9de017b324ecb0a2"
    },
    {
      "path": "products/66727f6c-e831-4626-896a-849d255c55cc/e03f1b84-7602-4031-a659-de9d3432b3e8.png",
      "bytes": 1731642,
      "etag": "e733845b63d4c4ca262110b4e7a7942d"
    },
    {
      "path": "products/66727f6c-e831-4626-896a-849d255c55cc/f219a8ab-2f7f-4ebe-ba0f-b9226dcfeba5.png",
      "bytes": 1819412,
      "etag": "730782610bd8e0856f9e0aae13c29fd3"
    },
    {
      "path": "products/670b8e46-99a1-4d11-a17c-8947a92c135e/0de4001c-620e-4778-a4b0-5ae798559f1e.jpg",
      "bytes": 377552,
      "etag": "575abc39e88ee9d228c49aae703bbb60"
    },
    {
      "path": "products/670b8e46-99a1-4d11-a17c-8947a92c135e/89db6cf5-4778-4fc0-ad0a-52b406796aef.png",
      "bytes": 1663792,
      "etag": "659cb3e2b2a886b31161b324bd10d13f"
    },
    {
      "path": "products/670b8e46-99a1-4d11-a17c-8947a92c135e/8e738215-8d31-4cb6-8d1e-6e60c81c9ea6.jpg",
      "bytes": 425808,
      "etag": "227fb8bfb380b55cfe1add8dd3ae009f"
    },
    {
      "path": "products/670b8e46-99a1-4d11-a17c-8947a92c135e/a93f59f9-e061-4bae-9e06-f9d3fdf8d1f4.png",
      "bytes": 1575743,
      "etag": "622d5afd34b11863b97b77e1b87d0298"
    },
    {
      "path": "products/74bea9ef-1189-4aed-bb35-0b72251e3321/17c032e6-9dbe-4b51-8609-67ee0915c2a7.png",
      "bytes": 1729737,
      "etag": "8bf4ad49b52b01b3b1a70c15e936c1f8"
    },
    {
      "path": "products/74bea9ef-1189-4aed-bb35-0b72251e3321/3c346832-3afa-44ed-bef7-9f09f98ea3a5.png",
      "bytes": 1373207,
      "etag": "91a3de8ea10bfedf81ecd10383c96e1e"
    },
    {
      "path": "products/74bea9ef-1189-4aed-bb35-0b72251e3321/3db6cf93-c7d9-4f46-b395-5cc492564f67.png",
      "bytes": 1373207,
      "etag": "91a3de8ea10bfedf81ecd10383c96e1e"
    },
    {
      "path": "products/74bea9ef-1189-4aed-bb35-0b72251e3321/404c471d-d8ae-4e53-a599-c3a934ecfaf5.png",
      "bytes": 1630415,
      "etag": "6a48da84145dbf4e6fdf9bd0ad790681"
    },
    {
      "path": "products/74bea9ef-1189-4aed-bb35-0b72251e3321/5129ba18-4877-472e-a95d-4296516660fe.png",
      "bytes": 2140331,
      "etag": "7c466fd4fcafcb581c9ccc808c5460ed"
    },
    {
      "path": "products/74bea9ef-1189-4aed-bb35-0b72251e3321/5ec46dce-7ea7-4204-a1a6-c116b0778dca.png",
      "bytes": 1767381,
      "etag": "66b9a5fc25d772e073812cd9ad4ee791"
    },
    {
      "path": "products/74bea9ef-1189-4aed-bb35-0b72251e3321/a2b2502c-58d4-4f93-b7e4-40c9ece56da4.png",
      "bytes": 1565769,
      "etag": "f54f5eee606b51c41206a273050ddfa3"
    },
    {
      "path": "products/74bea9ef-1189-4aed-bb35-0b72251e3321/d948fd17-68fc-4deb-b756-87bec69ffdb8.png",
      "bytes": 1431076,
      "etag": "60bb4e23a30576f5da938f575a2944f3"
    },
    {
      "path": "products/74bea9ef-1189-4aed-bb35-0b72251e3321/f36c6d30-d1f7-4c3c-9428-e24c74063f94.png",
      "bytes": 1543700,
      "etag": "0a3ebf3279efab1cb4f9e35b44ba0f42"
    },
    {
      "path": "products/74bea9ef-1189-4aed-bb35-0b72251e3321/fdf48914-c7fd-4a6d-a441-b1b454977564.png",
      "bytes": 1648759,
      "etag": "7d0a6553e41bc421deee80e7f70d568b"
    },
    {
      "path": "products/757c6865-c9d7-4c17-9cbb-a12c5269ab03/17cf2e0d-2697-4f44-bd7e-18e4c618025c.png",
      "bytes": 1930920,
      "etag": "c533bb0cb62f95ae5ed25f711569c0b0"
    },
    {
      "path": "products/757c6865-c9d7-4c17-9cbb-a12c5269ab03/1eed7a12-ad9c-4d70-82a6-8b5facb53123.png",
      "bytes": 1705471,
      "etag": "bdd6d50080c32a7b8844469d10f4e9cf"
    },
    {
      "path": "products/757c6865-c9d7-4c17-9cbb-a12c5269ab03/2cf5a5d3-49e3-475c-8479-b723cbd2e081.png",
      "bytes": 1901061,
      "etag": "fd2f145e1a6a572f457033425c0cf641"
    },
    {
      "path": "products/757c6865-c9d7-4c17-9cbb-a12c5269ab03/9e892101-2f67-43b5-8d96-e30a222e02eb.png",
      "bytes": 1697715,
      "etag": "bf73d45b198c51a6da2bd4cbc4805782"
    },
    {
      "path": "products/757c6865-c9d7-4c17-9cbb-a12c5269ab03/b3b8dd7a-2879-42f5-a904-153e76288f28.png",
      "bytes": 1824243,
      "etag": "7022cb8d377b8fd6230d2446c2f92837"
    },
    {
      "path": "products/757c6865-c9d7-4c17-9cbb-a12c5269ab03/bb0da807-5d19-475e-b1fb-2f91668dc858.png",
      "bytes": 1793550,
      "etag": "90d56a90f9c5e686042280c4d96013f1"
    },
    {
      "path": "products/757c6865-c9d7-4c17-9cbb-a12c5269ab03/eb68f551-25ab-4293-b9e0-351d72982cfd.png",
      "bytes": 2224075,
      "etag": "dfb91b237e5c54fe8fbf491f77fca692"
    },
    {
      "path": "products/757c6865-c9d7-4c17-9cbb-a12c5269ab03/fb9af4f0-2041-4e72-8ac9-a0d6208635f7.png",
      "bytes": 1950403,
      "etag": "fd5765ed0f0b79951a9a687889bcbe85"
    },
    {
      "path": "products/7b946eaa-1a2a-4bcb-8d62-0b31b18cba02/2a3903d1-af7c-4187-a726-9d0800a1839b.png",
      "bytes": 2429616,
      "etag": "c362e57aa706bb04ec332c6428ae4f7f"
    },
    {
      "path": "products/7b946eaa-1a2a-4bcb-8d62-0b31b18cba02/3c7bbad9-364e-4cb6-8235-ddcdc8d31284.png",
      "bytes": 1501683,
      "etag": "1d7f96aa45a0b9e5969748812f1dd16b"
    },
    {
      "path": "products/7b946eaa-1a2a-4bcb-8d62-0b31b18cba02/55290421-cfa4-4c00-82d1-d40819256ee6.png",
      "bytes": 1535116,
      "etag": "61fd38cf6d00fe75c99e3b6392a4bad0"
    },
    {
      "path": "products/7b946eaa-1a2a-4bcb-8d62-0b31b18cba02/66e1ac66-ecaf-434d-aaa2-441375c94bdf.png",
      "bytes": 1622473,
      "etag": "35ae7c503327e223ba02a655fedcfe33"
    },
    {
      "path": "products/7b946eaa-1a2a-4bcb-8d62-0b31b18cba02/6c01e051-7156-4f30-8013-2225d54f42df.png",
      "bytes": 1610664,
      "etag": "fa243ff2f477a95d187b5181df5648d9"
    },
    {
      "path": "products/7b946eaa-1a2a-4bcb-8d62-0b31b18cba02/81fd396f-31d4-4fc7-914e-6f8362372499.png",
      "bytes": 1550221,
      "etag": "836d3ef0523bf2fb38c8ebf9f6d5e501"
    },
    {
      "path": "products/7b946eaa-1a2a-4bcb-8d62-0b31b18cba02/8fc95241-a4ec-4c5c-9f81-89cd48967b4c.png",
      "bytes": 1571157,
      "etag": "2abcc7128a0553a90ffa56bacf7320e2"
    },
    {
      "path": "products/7b946eaa-1a2a-4bcb-8d62-0b31b18cba02/a9a89141-8f30-4b36-aedf-8075f260568f.png",
      "bytes": 1533532,
      "etag": "521529e8072cb53a832648cfb1e8b916"
    },
    {
      "path": "products/7b946eaa-1a2a-4bcb-8d62-0b31b18cba02/d12821c5-8445-4879-8635-5526e7f6eec7.png",
      "bytes": 1597355,
      "etag": "ffd74b9336a7589a8143543a4fabdc4d"
    },
    {
      "path": "products/7b946eaa-1a2a-4bcb-8d62-0b31b18cba02/ea582a4d-ab73-47a3-a6cd-fc14d72369df.png",
      "bytes": 1550736,
      "etag": "b7ad825acfc6decb29310c4be75a4c58"
    },
    {
      "path": "products/7b946eaa-1a2a-4bcb-8d62-0b31b18cba02/ec37f32f-602f-42b2-b770-a5318f463b64.png",
      "bytes": 1517205,
      "etag": "ec225b3c5e2c7718f892f6922a58f548"
    },
    {
      "path": "products/82a4cd32-5844-4b15-a1b5-2b849a6ec59a/61867050-1bc8-438b-968c-9e2cccce0026.png",
      "bytes": 1683945,
      "etag": "42d9166458dce942edd62fedee5823db"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/0250a621-c09b-4600-9158-be1d86bd5cea.png",
      "bytes": 2338876,
      "etag": "f5c8e12aef53228375b5511b52a84abe"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/06aa66a6-5593-4acc-bb95-7a89bdb7c08f.png",
      "bytes": 1497427,
      "etag": "71f37ce02f6452a5a5d0758eaea157b2"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/0e73d386-8773-4a59-8947-3831f1de27db.png",
      "bytes": 987781,
      "etag": "b0ef3fb22ea32acc4e8f6a80553a077d"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/3cf4828d-c3ab-4a19-bd61-3354d121d58b.png",
      "bytes": 1695349,
      "etag": "165711abaa3d092176723d240a56a457"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/42438735-057b-4888-82ba-8bb41562139e.png",
      "bytes": 1701095,
      "etag": "b2cb6a78db933ab439590b34f81d08d4"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/66bd9eae-3621-4b7d-af4d-90e947f0174b.png",
      "bytes": 1027816,
      "etag": "fd875bb4391718708c6a32e0f7c4b706"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/6f52951c-a0cd-4b66-a4ab-91843a38bae1.png",
      "bytes": 1450343,
      "etag": "6ccf1c72f5ed8b5255c7d49a97d240ef"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/94ccd38d-edeb-4359-9cb9-9fa6c37f1668.png",
      "bytes": 1431104,
      "etag": "9e8a59a1609db76a16ba0428538375be"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/9be02fd3-4789-432e-9f8e-872d20c64163.png",
      "bytes": 1630418,
      "etag": "a079f4bcb34f02e44399909e39d325ae"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/a39e7169-4fe1-4e8c-8210-81050e49e119.png",
      "bytes": 1489025,
      "etag": "64452d281fa180040802a90617a78ee0"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/da94b6ba-e13f-42ff-9a77-ee8935429eed.png",
      "bytes": 1461675,
      "etag": "b4cb01df7e11669c8a552375f5f136ad"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/fa556b49-5f42-4711-95db-6403e6978766.png",
      "bytes": 1616330,
      "etag": "719e0041966eb558585e2609a4aaf65c"
    },
    {
      "path": "products/82eccfa8-dbb8-426d-afdd-c3a30d59700e/fe598c22-6163-4418-9a37-fe8634db32c5.png",
      "bytes": 1733720,
      "etag": "5dfc05560491bed14b982525b7c78342"
    },
    {
      "path": "products/8599ab83-5791-43d2-a653-864208151c13/a2647bf3-cae3-444f-b59b-a700d3ea357e.png",
      "bytes": 1908930,
      "etag": "7c8fec9976f9fc3b904ca5ba31650c76"
    },
    {
      "path": "products/8599ab83-5791-43d2-a653-864208151c13/f23e73b2-a060-4541-b00d-e256352fbf8c.png",
      "bytes": 2054009,
      "etag": "74e8324beb1cee3652a48b00f957fc61"
    },
    {
      "path": "products/8973c42a-adae-4111-b892-a9486fdfd2ec/5fc301fe-face-4642-95af-140f63213d86.png",
      "bytes": 2154653,
      "etag": "e2a4b8d5e7084903ea0fe9d1ebddca03"
    },
    {
      "path": "products/8973c42a-adae-4111-b892-a9486fdfd2ec/7a23c97d-5ef6-4d93-be4a-177675fc9948.png",
      "bytes": 1671420,
      "etag": "3f3928f16af095deb631e52b27069c62"
    },
    {
      "path": "products/8973c42a-adae-4111-b892-a9486fdfd2ec/bd849362-ec6d-464a-add9-f68a72d84686.png",
      "bytes": 1659004,
      "etag": "85e5601260a5c3a2c5696ae3c770a6cb"
    },
    {
      "path": "products/8973c42a-adae-4111-b892-a9486fdfd2ec/dbdf51db-392c-4dfd-86a8-16697c459b8b.png",
      "bytes": 1493347,
      "etag": "777524830115a87edf68448e62ae76bc"
    },
    {
      "path": "products/8a993843-fc4b-4205-a76c-3b3b625145e5/35e4f796-b04e-4275-8844-35312ab03dad.png",
      "bytes": 1430265,
      "etag": "d52499144c2f88c51b04c7e2cee08f27"
    },
    {
      "path": "products/8a993843-fc4b-4205-a76c-3b3b625145e5/7bf603c8-be6c-4744-9c78-4cde804d9bc9.png",
      "bytes": 1783004,
      "etag": "9012d1438c9944c908995d06b4afac91"
    },
    {
      "path": "products/8a993843-fc4b-4205-a76c-3b3b625145e5/f875f7a6-ee19-4003-aec2-b4b8b026c81f.png",
      "bytes": 1481544,
      "etag": "7ff72537cc5e394b85f932385fd84e76"
    },
    {
      "path": "products/9bdceca7-99fd-40ae-a70f-3bfa3c8bb2dc/14076cd3-28c2-423e-bb19-902789fca4b9.png",
      "bytes": 1851511,
      "etag": "07b8e8566663cffa9e22d4af85d659b5"
    },
    {
      "path": "products/9bdceca7-99fd-40ae-a70f-3bfa3c8bb2dc/150f010f-782e-4a4d-bd4c-3ce391bd9ceb.png",
      "bytes": 1440238,
      "etag": "d5aed104e5e5212602b4823a0dfc0168"
    },
    {
      "path": "products/9bdceca7-99fd-40ae-a70f-3bfa3c8bb2dc/70054203-023e-48ea-a1df-5529ba40528c.png",
      "bytes": 1889348,
      "etag": "f43ed7355bacb6cf0656dcde48585ab5"
    },
    {
      "path": "products/9bdceca7-99fd-40ae-a70f-3bfa3c8bb2dc/d9c70cda-048d-4b90-91e0-5439239c6d2d.png",
      "bytes": 1427529,
      "etag": "d2d834af1b86da82ea159298909251fa"
    },
    {
      "path": "products/9ef261c7-f751-441a-ada3-1cc0df106cc9/8f26bb66-b082-4c5b-8276-12de4e558450.png",
      "bytes": 1639469,
      "etag": "d1a1fa588505686f8ccb493cffe3cf1e"
    },
    {
      "path": "products/9ef261c7-f751-441a-ada3-1cc0df106cc9/97321ae3-e8bf-4245-b3d4-74b6cd37aa06.png",
      "bytes": 1494066,
      "etag": "1278847afaee3d7240f5498906259297"
    },
    {
      "path": "products/9ef261c7-f751-441a-ada3-1cc0df106cc9/b83278cc-942f-481b-9126-c608d316e93e.png",
      "bytes": 1469373,
      "etag": "a8b252f0dc0916b307d6c645e725b149"
    },
    {
      "path": "products/9ef261c7-f751-441a-ada3-1cc0df106cc9/d1171da0-1d29-409b-aaec-bc6233fbc1b7.png",
      "bytes": 1342493,
      "etag": "4f3a0e95e725149888867a7c5cb8202f"
    },
    {
      "path": "products/9ef261c7-f751-441a-ada3-1cc0df106cc9/d9cc0721-f3c7-4257-b07c-d43914adcf9f.png",
      "bytes": 1407948,
      "etag": "6dc45539b05be6a7f08bc8fc3968e420"
    },
    {
      "path": "products/a43d901a-6274-41ff-9ffb-ca849a50165b/ab9af6b9-0310-4ef5-b95a-de8715068f49.png",
      "bytes": 1378420,
      "etag": "53253ed9d20a5409fa3b77daba12e81f"
    },
    {
      "path": "products/a43d901a-6274-41ff-9ffb-ca849a50165b/c23d1dc2-9e02-4ee5-bbe4-e7fbada909fa.png",
      "bytes": 1675562,
      "etag": "383ce0ad7c878c18e32b91c86be363b2"
    },
    {
      "path": "products/a8e95064-c8c4-4763-9970-6e1ddf3ee6ad/0687ce61-1ef8-4287-a976-627e97def178.png",
      "bytes": 1444601,
      "etag": "96254dcf6941edb56307106c6eb7ed6e"
    },
    {
      "path": "products/a8e95064-c8c4-4763-9970-6e1ddf3ee6ad/0d055624-31e9-4666-a2c6-d54f10733ea2.png",
      "bytes": 1390267,
      "etag": "a85d8f036df8cba94ba1967b964367cb"
    },
    {
      "path": "products/a8e95064-c8c4-4763-9970-6e1ddf3ee6ad/160a1209-ac7c-4e7d-a766-1939736bb831.png",
      "bytes": 1436254,
      "etag": "8f2ef3eb8c4e32776d3c462624b7542d"
    },
    {
      "path": "products/a8e95064-c8c4-4763-9970-6e1ddf3ee6ad/2d4af7f9-4833-47fb-b466-3528553c5aff.png",
      "bytes": 1329946,
      "etag": "a6bdc69af0aa4efa64fad86d9b9c7f70"
    },
    {
      "path": "products/a8e95064-c8c4-4763-9970-6e1ddf3ee6ad/3c750554-a764-477f-aa51-8b9dab31079a.png",
      "bytes": 1606049,
      "etag": "0228cfaf578430652cd3cd1233402801"
    },
    {
      "path": "products/a8e95064-c8c4-4763-9970-6e1ddf3ee6ad/44534698-f0f3-453b-85c6-a56ffbd6f54e.png",
      "bytes": 1430265,
      "etag": "78343bf82f80764fcc87c0a7531ce605"
    },
    {
      "path": "products/a8e95064-c8c4-4763-9970-6e1ddf3ee6ad/67c3c63d-3058-4878-b732-3c8b39dbd9d3.png",
      "bytes": 1501854,
      "etag": "b30e72e6a3dc1ccef6b206bb51eeea9b"
    },
    {
      "path": "products/a8e95064-c8c4-4763-9970-6e1ddf3ee6ad/bf28458c-749f-4363-af5d-da875f4da597.png",
      "bytes": 1365861,
      "etag": "6569fa45996839f58cee70b1de9e229e"
    },
    {
      "path": "products/a8e95064-c8c4-4763-9970-6e1ddf3ee6ad/ce46338c-b711-4339-a7b1-8aec2a7d9f62.png",
      "bytes": 2033734,
      "etag": "46880fc18190f910718204726a6c8b9f"
    },
    {
      "path": "products/a8e95064-c8c4-4763-9970-6e1ddf3ee6ad/fe2ff4be-9dff-4d35-8152-ad5f0e716973.png",
      "bytes": 1414169,
      "etag": "c79deab719c9a56b7f4ef0a1064f0279"
    },
    {
      "path": "products/aa6099dd-20a7-43bd-9ef1-c9733f8845e4/7869c5b3-b8a2-4095-8760-69431d08745a.png",
      "bytes": 1956761,
      "etag": "011cdbf724d09f7703415cffa88c7f4d"
    },
    {
      "path": "products/aa6099dd-20a7-43bd-9ef1-c9733f8845e4/cff5c77c-2fe9-4ce1-acee-d9ff3335fc51.png",
      "bytes": 1409179,
      "etag": "218c87238899d392a84349c474901da2"
    },
    {
      "path": "products/aa6099dd-20a7-43bd-9ef1-c9733f8845e4/e6e2ad9e-80c1-459c-9b21-49c43ab5b40c.png",
      "bytes": 1961032,
      "etag": "aedb1f5d4ad9359754560708d182027e"
    },
    {
      "path": "products/ae263265-134d-4c92-acfe-552c2c8124b0/20ecc615-5dd5-4603-baa3-0c767f5c06c1.png",
      "bytes": 1876154,
      "etag": "94c0192a474771347b3b48d36304f40b"
    },
    {
      "path": "products/ae263265-134d-4c92-acfe-552c2c8124b0/51be4890-0643-4b3a-a8ad-24d4bddab295.png",
      "bytes": 1476334,
      "etag": "66c55f9bfbf3f8a5840fae80888a6504"
    },
    {
      "path": "products/ae263265-134d-4c92-acfe-552c2c8124b0/610aea50-73dc-4b28-8400-e77def62eece.png",
      "bytes": 2142141,
      "etag": "824bf076161e3215c08c712d932984c6"
    },
    {
      "path": "products/ae263265-134d-4c92-acfe-552c2c8124b0/9e1ea091-aabc-431c-804e-fe4b9be7f0c6.png",
      "bytes": 1435122,
      "etag": "404da2d11de87f523dc788b1464ba583"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/0a241e78-4360-4450-bc42-e3816060ee26.png",
      "bytes": 1194020,
      "etag": "98bf60221a1b10419400a8b12df58e52"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/0b492bdc-8e00-433a-82e6-95f7e2678c3b.png",
      "bytes": 1344529,
      "etag": "0aa85814e7b96bf81f62f8a178d685c4"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/1275ae95-0529-4edb-a607-557189da0073.png",
      "bytes": 1948351,
      "etag": "5634a3a688ddd452822a8a2ff6aecbd9"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/5ff40375-5915-4eb2-b6ca-0046c5317676.png",
      "bytes": 1248123,
      "etag": "4b921a3fc7e8e02173bfa390c54fef26"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/789446fb-e8f2-4451-80ea-66d5644c83c4.png",
      "bytes": 2013289,
      "etag": "e18181ff19b543990d0cd11463dddb39"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/85e30ab2-ad42-47f2-9345-297ad0433eb9.png",
      "bytes": 1269705,
      "etag": "6dfd06a4d004635695f77bc2c39f329c"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/9da69010-d41a-41f3-8eb9-3c0e46a7dc7f.png",
      "bytes": 1339717,
      "etag": "50d35f144958c240ddbd16be0a876cb1"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/abf48cdb-14bf-4b92-ab2e-8549f4a71440.png",
      "bytes": 1251242,
      "etag": "73cc365347f4ded794d5bc55e19356b0"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/b7204dbe-edce-4df2-bce1-419d81d5908f.png",
      "bytes": 1292662,
      "etag": "642ba50d51c3651ee4004a0016f311fd"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/e04951aa-62d2-4aa8-8d76-db34a4082ead.png",
      "bytes": 1443270,
      "etag": "2bb4b8fe441a80c7c4f68d47484aeece"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/e8c87224-bd87-4aff-b4bc-fb9662bc79b1.png",
      "bytes": 1200320,
      "etag": "6e810aa6a9346790b28bb876209441ae"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/f14863af-fc2c-480a-8ca2-c21940eacad4.png",
      "bytes": 1421535,
      "etag": "a3370c7bbe9ff348b96c3f2fdff5bfbf"
    },
    {
      "path": "products/b18e73e6-ace6-4f5a-a950-c5a298a4bfe3/ff204ac7-aa1b-4927-b38a-3374cc03db1f.png",
      "bytes": 1509666,
      "etag": "748308828fec79df3026b77dc5a17a2d"
    },
    {
      "path": "products/be32e774-2bf5-4794-a41a-c3939d958d70/52455dcd-7bdc-48fa-814f-f42dead6d6f6.png",
      "bytes": 1689522,
      "etag": "494cf6dd6d8f2db55d52baf31e21eee5"
    },
    {
      "path": "products/be32e774-2bf5-4794-a41a-c3939d958d70/623aa47c-d0c4-4720-b256-89803e1d4009.png",
      "bytes": 1396078,
      "etag": "f96e492d32d972bbc7268e01f395d0fd"
    },
    {
      "path": "products/be32e774-2bf5-4794-a41a-c3939d958d70/9ed010b9-bc99-480e-927f-83060db2b810.png",
      "bytes": 1781617,
      "etag": "33a8ff8fbb9b426a6e92e2d8f4ac95b3"
    },
    {
      "path": "products/be32e774-2bf5-4794-a41a-c3939d958d70/b1927026-ce4c-422c-affc-7c89f5fc136f.png",
      "bytes": 1276277,
      "etag": "e38aa95690db3420435cf2e8cbe6cc72"
    },
    {
      "path": "products/be32e774-2bf5-4794-a41a-c3939d958d70/c0305e69-be82-4007-8fa7-b1d516e826bf.png",
      "bytes": 1702682,
      "etag": "1f4b4a990ccc6210ffad7b55b4f5b2ca"
    },
    {
      "path": "products/be32e774-2bf5-4794-a41a-c3939d958d70/d925ce04-5b0d-4ab8-b6e9-5fb6bdf8c9a0.png",
      "bytes": 2537932,
      "etag": "e5dc8a1013ee8c38f2ef21df8116f3e4"
    },
    {
      "path": "products/c6e7f2c2-eb1a-4067-b94e-b4f9ce0efc35/3308dd2e-a07b-41cd-a285-d2fe7d19b554.png",
      "bytes": 2446042,
      "etag": "7c1a8feae5eb7fa5e3e6f626e3ecbdea"
    },
    {
      "path": "products/c6e7f2c2-eb1a-4067-b94e-b4f9ce0efc35/7485a04c-be9d-4476-bac9-c77bff78b97f.png",
      "bytes": 1559109,
      "etag": "3743ba4fcea3146d56dc063367dbb31b"
    },
    {
      "path": "products/c6e7f2c2-eb1a-4067-b94e-b4f9ce0efc35/d7572aec-15d5-4884-a22a-1657b60a8c84.png",
      "bytes": 1711278,
      "etag": "ed9e7d26a78ef5f30243216c8e015622"
    },
    {
      "path": "products/cdc81035-ba9f-4ac4-ba65-c639afe53065/53ae5541-5222-46e3-a742-7d8b40d656ec.png",
      "bytes": 1912884,
      "etag": "b51d8db41e3cff97d4c3d0b7b32baf6f"
    },
    {
      "path": "products/cdc81035-ba9f-4ac4-ba65-c639afe53065/5cfc5b8b-25aa-47cf-bc5f-76c729d44f4b.png",
      "bytes": 1979325,
      "etag": "b12c9d47feb3b7390b6c75e9fecf604f"
    },
    {
      "path": "products/d6bba59c-25e8-4d55-a57f-c60eb89c3904/1b3331e2-03d5-4ec7-bcb0-1b41b401d2af.png",
      "bytes": 1563572,
      "etag": "280a8fdc4d450fb007a34e9fef183341"
    },
    {
      "path": "products/d6bba59c-25e8-4d55-a57f-c60eb89c3904/2003e232-2f60-43cd-8ff5-bfdd5dbe0a1d.png",
      "bytes": 1747457,
      "etag": "b8ea8f9445fb8d88b8055372114ad0f5"
    },
    {
      "path": "products/d6bba59c-25e8-4d55-a57f-c60eb89c3904/3381c947-03d1-42d6-b467-f272ff17b41d.png",
      "bytes": 1487662,
      "etag": "fee6e39d73143786bd3c7711a73545b2"
    },
    {
      "path": "products/d6bba59c-25e8-4d55-a57f-c60eb89c3904/6742832c-4fb8-4aa9-bd10-6d5b98db7f0d.png",
      "bytes": 1526114,
      "etag": "b1a9912d7bf3ce0bb7588209510c1f4f"
    },
    {
      "path": "products/d6bba59c-25e8-4d55-a57f-c60eb89c3904/a21ad0e2-70f8-46a0-9e16-5febaef4ffc8.png",
      "bytes": 1720877,
      "etag": "486f14511fa2348f791ad700c16cb262"
    },
    {
      "path": "products/d6bba59c-25e8-4d55-a57f-c60eb89c3904/a74c4986-5b54-440e-a82a-e1753f534ea3.png",
      "bytes": 1549106,
      "etag": "d61e997198a7385acc40963daeb64b78"
    },
    {
      "path": "products/d6bba59c-25e8-4d55-a57f-c60eb89c3904/ce400e91-cb45-4889-857c-841877d944e6.png",
      "bytes": 2240066,
      "etag": "1f5c432a149d917f832efad8aa96cf53"
    },
    {
      "path": "products/d6bba59c-25e8-4d55-a57f-c60eb89c3904/df981e5c-268d-4202-8376-179cb300c91e.png",
      "bytes": 1529508,
      "etag": "10d952cdfde0d083a609468c35c58b92"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/038884dd-778c-4fea-84bb-ba63172e420b.png",
      "bytes": 1760921,
      "etag": "3414192b094c94107335c17337800b20"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/0e1455c5-5cbd-4ce3-9453-e6c262bfb939.png",
      "bytes": 1725505,
      "etag": "9cd413c5c3735808cb2679fc8b315ad1"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/1feb8f3e-e414-4f9f-b7ae-a21894ff24b7.png",
      "bytes": 1636497,
      "etag": "7ca8de1cf3e23bb2d42c80da2a7c8317"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/2797ced0-017e-410d-996f-8cee2173e38c.png",
      "bytes": 1613585,
      "etag": "df05aa0ba8f505c50ec37b29db56115f"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/340d8c51-c7d1-4fc3-bc22-125172294f98.png",
      "bytes": 1851918,
      "etag": "c7519ba1e3afd665967cc68bee92b857"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/3b48f9af-ce3c-469c-8e1b-456686c172c0.png",
      "bytes": 2160873,
      "etag": "91cfd6e9c7eaff1cfd113a4e20d9e9b6"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/3bc9dc6d-01ac-4b98-9565-2b21a3bc506c.png",
      "bytes": 1351232,
      "etag": "e5d4367eef14c9fc145bbe592e8d13b8"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/3f5b6d01-5b21-405c-a750-dabaa3e21c8a.png",
      "bytes": 1361861,
      "etag": "8d43e3ee7c1c470e4997df8121bde4e5"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/4343d5ad-6d73-433d-bead-ebfc72fe5f89.png",
      "bytes": 1709877,
      "etag": "a98f2613b4986a26b550c55d76f5bfb4"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/4b22cc2d-1e74-4bf6-be6a-ccd970c98e85.png",
      "bytes": 1604252,
      "etag": "6e11c0f7d3ee3cb661257bf35cd1d0ea"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/5d84f04c-4631-4080-be7a-95e3155ce2d3.png",
      "bytes": 1824711,
      "etag": "53faf3e8aa61ed1f16a2c2dda93097b6"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/5dc7b44c-d8dd-4d0e-b9e5-e24019e3f0fd.png",
      "bytes": 1627198,
      "etag": "e7cff1c399a366ee515f02d81206a058"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/5ebeb6e8-7221-43b1-b329-8ff402dfd9ff.png",
      "bytes": 1770678,
      "etag": "e19452550bf9ca0b62857b89c925bc2f"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/6750f19f-ae15-4ebc-801c-78a4315a165d.png",
      "bytes": 1767130,
      "etag": "61f12927350708c27d3a9765ca31e69d"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/67bda6b3-15b6-48fc-90e9-464988e09a94.png",
      "bytes": 1667766,
      "etag": "0e5a2278836f2224c3cb5d2ce30f8430"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/71813897-7b75-45da-94a5-903d771c5e45.png",
      "bytes": 1369493,
      "etag": "7605d2aea864e2787a49a465cf857b09"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/7d7c39dd-db7f-4a96-85ca-8dd13a72e976.png",
      "bytes": 1874634,
      "etag": "19802655aa789a1bd14c42b8c5e9a5a7"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/829f144e-2499-4958-9c74-34aa63c482db.png",
      "bytes": 1644588,
      "etag": "c8ebee4d8980b4c6e38973f7d97f1cfe"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/8c411ff0-d0a6-4acb-ab8d-3309f648a663.png",
      "bytes": 1567468,
      "etag": "238691f4978930a1fd42e3a1c8ddfc93"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/90cff043-dd59-42e6-af92-48a6aafc4182.png",
      "bytes": 1538939,
      "etag": "811e144a28405e4390b37695c457677d"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/bbd11366-4125-4cdf-a57e-d1741fa05cc7.png",
      "bytes": 1700710,
      "etag": "13980f3d51bc71ee69d4149992d60406"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/c05fea1f-5d22-46a9-b547-65962d1828c3.png",
      "bytes": 1609225,
      "etag": "1279dd9f21e29c9fce94860a08c7147b"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/c38c7a01-36e2-4fc7-ab68-05ce3f482991.png",
      "bytes": 1740336,
      "etag": "3ec91a6376401e665b043e9448cf33cb"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/c5d34a1a-7898-4a15-a8b9-aeb87af26feb.png",
      "bytes": 1729766,
      "etag": "86662a0e788217efed7224dba94fda44"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/cb56d886-e42d-4176-a49b-7631ca586c16.png",
      "bytes": 1654712,
      "etag": "a3e173225dab6fe6349010158110940c"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/cc76e9f0-7886-4769-a58d-1642d0b79777.png",
      "bytes": 1535700,
      "etag": "3182fe41a70fd909f86b7ad2dafb4004"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/cc7ebeda-c634-4a36-a3af-cdd179f019e8.png",
      "bytes": 149272,
      "etag": "2d76f341f6683cf13eb89b06af0c19c5"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/cce68ed7-3d62-4f78-a5cb-02a966a37fdd.png",
      "bytes": 1647947,
      "etag": "19f9280c6047a65a4cb6f2cd920f9bed"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/d465f4cc-aab0-48fe-ab81-9622b3ad85de.png",
      "bytes": 1695519,
      "etag": "eccba3d5ac4eca68b660a16cfc66a847"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/d52d6b1e-60d1-444e-8798-10cc56a15846.png",
      "bytes": 1652149,
      "etag": "c8e5c4b6869ee2ef0f0dc81f65034f6b"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/f512940f-35d6-415a-8be2-7188a56bf8b6.png",
      "bytes": 1536532,
      "etag": "27c0bb8684e9f5b120e07b8547cb2ff0"
    },
    {
      "path": "products/dc8dda52-1972-4527-8d42-37ea8e125c96/fb764502-48a2-4bd9-8cef-919fa28e9268.png",
      "bytes": 1568914,
      "etag": "76bb674cfee01b288f5f13cff4c28e18"
    },
    {
      "path": "products/e2f7d80a-8db7-4c90-a06c-568bb8e61015/3ccc3b50-f5b7-441b-b330-1570fda6bb41.png",
      "bytes": 1839579,
      "etag": "4c1193d6ba850ffd8f0c883492470e72"
    },
    {
      "path": "products/e2f7d80a-8db7-4c90-a06c-568bb8e61015/9919d2b3-1a61-424b-8c19-3414455c213a.png",
      "bytes": 2205095,
      "etag": "a910deee866ccc93e894692c394d0d1c"
    },
    {
      "path": "products/e2f7d80a-8db7-4c90-a06c-568bb8e61015/f3262281-13ea-4d61-a75c-95e382ddf74c.png",
      "bytes": 1686765,
      "etag": "08a600e920ca781a77c2f18b96dd8a8f"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/19b961d4-1c3b-4a3b-91b7-f202949c56ed.png",
      "bytes": 1637239,
      "etag": "6618482545a21a5d368b00e419de360f"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/295a29ea-9698-4f9c-bd8d-d8dee0e758be.png",
      "bytes": 1803395,
      "etag": "f20c329b6089f8070a764206cf162cbd"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/5b45cf1a-5b22-48ec-9e29-8347abea626f.png",
      "bytes": 1611879,
      "etag": "47ce80cadc77ef09ae95209acf6235c7"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/73376bd4-8c78-48d3-aa1d-b2e39cb3358a.png",
      "bytes": 2311542,
      "etag": "d5eccfef922ee356289b6903a0e69598"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/75476d06-e94f-4f9a-b911-b5eae665980d.png",
      "bytes": 1614036,
      "etag": "95e46f9a2a403509a948b5271e2f0783"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/9cf61d79-ebef-4462-b049-3d7c076ee4ee.png",
      "bytes": 2253931,
      "etag": "6bedc8c63956a3447fdd03b52894cf54"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/a38fbf81-7137-4469-9015-4c6a45b289f8.png",
      "bytes": 1656106,
      "etag": "36e3d34e30c156b914bba63d49a81214"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/aae8677c-3c0a-48a4-8c2f-5b6e0b55334d.png",
      "bytes": 2246424,
      "etag": "150b20ff5bea3d46a17870a7d406a774"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/c12900a9-4d72-4e21-aa1e-76193b127c7e.png",
      "bytes": 209350,
      "etag": "54be0b07e62d82b739afff58b7c4ad7e"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/c845057a-0706-4952-a2b4-4978358d6372.png",
      "bytes": 3052953,
      "etag": "ea50b39f4227fee666fec36b76b8c548"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/da990a3f-5f63-43f0-b89e-c25a1b3984c3.png",
      "bytes": 1683374,
      "etag": "9c6493622419469065d91f16da13210c"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/dd6e0083-8503-4f49-aa60-67807782da9a.png",
      "bytes": 1679744,
      "etag": "c2ee4aa34b70ca951c62c74e5caa25f1"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/e0af35fe-dadf-4a82-bdea-d9b0eac9b91a.png",
      "bytes": 1631982,
      "etag": "d756e153eaa05888a502dd3640bcc675"
    },
    {
      "path": "products/ea9671bf-c360-47ad-8e3d-a7f58aa98c91/ec18aa9b-cad5-4b76-afc2-34eb9b8167c3.png",
      "bytes": 2552991,
      "etag": "97064989e028bb65fb8b92d763ea9a8b"
    },
    {
      "path": "products/ee58a17f-0d35-4914-8e11-ac8bf98a34b2/02626993-6626-4f65-a9f7-4f1f50742918.png",
      "bytes": 2065929,
      "etag": "872e41878c6bf09e7e46adf698ac017d"
    },
    {
      "path": "products/ee58a17f-0d35-4914-8e11-ac8bf98a34b2/10a14da3-7291-48b3-a984-db502335c055.png",
      "bytes": 2547297,
      "etag": "14ecbd4c70f282b34ed5038ea41e662c"
    },
    {
      "path": "products/ee58a17f-0d35-4914-8e11-ac8bf98a34b2/12e72451-f0e5-4ca1-9078-f9a0660b8bb8.png",
      "bytes": 2243433,
      "etag": "6063ae4ef01db06598488dbd7cf437af"
    },
    {
      "path": "products/ee58a17f-0d35-4914-8e11-ac8bf98a34b2/36db37d4-8481-403b-840f-a21cdcc04b20.png",
      "bytes": 2050248,
      "etag": "9e8818cab73c19dc022be1548d85c535"
    },
    {
      "path": "products/ee58a17f-0d35-4914-8e11-ac8bf98a34b2/fb70da4a-da48-4947-ad94-5ee0ca51379c.png",
      "bytes": 1925025,
      "etag": "ddca86bf4a2275415b029c30b13972da"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/090c831b-62bc-4e50-bc5d-c72d2247f977.png",
      "bytes": 1354000,
      "etag": "0e20ee9cf960502216b1556f185333c5"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/2199aa6c-e994-4959-9054-6706fec5a8c8.png",
      "bytes": 1900092,
      "etag": "b8ad18efb873525871ff338dd0dbc65f"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/28a9ae2b-dbcd-49a4-9094-36cdb5dabd22.png",
      "bytes": 1959671,
      "etag": "2db79458b5bcd44a285195377a8a75c2"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/2b3276c4-b324-469b-b895-aa6f85cce47b.png",
      "bytes": 1767381,
      "etag": "66b9a5fc25d772e073812cd9ad4ee791"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/2b77a1d8-800f-4570-8c4d-b3760fc54182.png",
      "bytes": 1410432,
      "etag": "63a718526ffc58e0788847742b04021c"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/2bc124a7-4446-45b2-848b-0a3eee01abbc.png",
      "bytes": 1693297,
      "etag": "680bb826a7a5adf2857636734729211c"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/2eab6df2-0a04-486e-b1d7-cd79e7eedf77.png",
      "bytes": 1678712,
      "etag": "e7d243bdf1ee2376b0d7aa16dbd1729a"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/3c16e703-d546-4b98-a5e9-008eea815d12.png",
      "bytes": 1543700,
      "etag": "0a3ebf3279efab1cb4f9e35b44ba0f42"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/45130f04-5784-4c49-9112-2885cbc0d2b4.png",
      "bytes": 1812484,
      "etag": "c81053a54f6586c8919eb42bca5a832d"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/5c02f933-c3be-41a1-9373-c19cd8a9f026.png",
      "bytes": 1313485,
      "etag": "7ae86f486375c1732cae827b70f54e70"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/5f8d2977-19e1-4593-bba1-a6994d43c116.png",
      "bytes": 1480539,
      "etag": "399ce954bb62ea2529df49eb44b35e4c"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/60e7ee25-91a7-4660-935d-a0bff0cb3143.png",
      "bytes": 1857442,
      "etag": "df1345fbef2432ea6ded4b8ae5853fff"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/62a82aee-5ff1-41c2-81dd-26da834cd581.png",
      "bytes": 1373207,
      "etag": "91a3de8ea10bfedf81ecd10383c96e1e"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/8b77689c-9a06-4f2a-9904-80f77268bb6e.png",
      "bytes": 1648697,
      "etag": "3e6d3e78624ee861f592df389fcdcfbd"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/963e8ce0-95af-469c-a667-502cb437e39c.png",
      "bytes": 1373207,
      "etag": "91a3de8ea10bfedf81ecd10383c96e1e"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/aba528a4-44f5-4693-813d-0e3a961792d0.png",
      "bytes": 1464426,
      "etag": "e93df029750bab1c18083219de52e318"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/b5806a63-12d9-4df4-bb74-05ad01808c5e.png",
      "bytes": 1362944,
      "etag": "039e328e8aecb80aeb892001df4dda9c"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/bbf17a27-2429-4f5c-a750-c8ee76aca756.png",
      "bytes": 1271667,
      "etag": "dfbbab6c57a3357e8c0c37c806306441"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/bcdc3fa3-3bf2-428e-8716-b34700296315.png",
      "bytes": 1327257,
      "etag": "be450dd17498740f213fe4c94add51a2"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/bee1b367-8813-4bcf-af64-be894b94f374.png",
      "bytes": 1478941,
      "etag": "5b10bfbdbfc9f4034c59dd82b415a39c"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/c025e47e-d875-4206-99ba-4274f4d90d9b.png",
      "bytes": 1367428,
      "etag": "c0a06fb9a6a1d4a391ee9b6bfaa05b74"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/c7309098-4325-401b-b55e-d0dda9bf5ce8.png",
      "bytes": 1431076,
      "etag": "60bb4e23a30576f5da938f575a2944f3"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/cb4046df-b66f-42c1-9a21-79f059529640.png",
      "bytes": 1618004,
      "etag": "2071c69de533b7c313f3a1c2c7f06418"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/cd250cbf-5b69-4151-8866-ec8dc3dcd219.png",
      "bytes": 1715083,
      "etag": "26c25f40a87b91baa14b37c9ad18e8cd"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/d00de4d3-45d8-473a-8355-870628401a21.png",
      "bytes": 1840987,
      "etag": "93219cd21f2046c1c8b04eb5073fd6e5"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/d779dfe8-cabc-45f9-b3b9-0fbb40005bec.png",
      "bytes": 1342715,
      "etag": "99be41ae4b5c3dae5a167eac3e1d1ff4"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/d8470e40-9b54-40f9-83a0-b9df277a548a.png",
      "bytes": 1610183,
      "etag": "db135873d50b4bc379fb27b1aad2801d"
    },
    {
      "path": "products/ee96bddf-85dd-41fe-b500-edef07a599d7/f1d20354-00b3-4b4b-80e0-fa2c9da58b22.png",
      "bytes": 1628066,
      "etag": "d0c947f52ae6a419ffda75b5662c10db"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/0f3a6dd5-f13e-4351-ab5e-8d6aef6ab427.png",
      "bytes": 1525930,
      "etag": "5465d0488d4166365793be16bbf17626"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/1ba1564b-bcc8-4a32-b909-eb87bb028455.png",
      "bytes": 1558328,
      "etag": "10c1e82af15dc3c3b2cc6ff6e7d80eaa"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/295a5512-56ca-4f4d-bdf4-76c4a18783cf.png",
      "bytes": 1352818,
      "etag": "970725f3ea82b58a0c3a365a6a3d0b08"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/368a558d-11c2-4c61-87d4-282d8695a892.jpg",
      "bytes": 405077,
      "etag": "fd559a465f8f5f1e64d663a7ea07003d"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/450e7205-1557-4de6-8767-bc7aab7d3057.png",
      "bytes": 1544968,
      "etag": "03b0aae05f4beaed8510381ef5e4459e"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/523bd841-2d86-43a4-b8e0-943703b9a06e.png",
      "bytes": 1450056,
      "etag": "0d0a43210edc526e5e01120a004aa5b3"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/5a945bb7-40bd-4426-8d92-d923f99847b6.png",
      "bytes": 1444751,
      "etag": "42bef1a09b72e6b1a2ceadf546363418"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/61fcacf5-2731-499e-af9e-27acfd0f1b39.png",
      "bytes": 1624307,
      "etag": "9acf8b40b1f0934cc516afef47568e39"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/7227a35a-3347-4c6c-9221-5f02c4d4febb.png",
      "bytes": 1467094,
      "etag": "2e8e3bfd4220b2b831bd3831c88d49b4"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/9a53981f-a5c3-4ea9-883a-2c260ea0a1f1.png",
      "bytes": 1402050,
      "etag": "9af7cfd6c5fafb95751650771cf71844"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/a5f4f2d2-9c37-4751-ac2a-f4b20318fe13.png",
      "bytes": 1453051,
      "etag": "c7a6c25063d07156ccd1bebb91532b76"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/de780c03-5f1f-4819-bd74-c2727a9dc4a8.png",
      "bytes": 1518461,
      "etag": "480b7eb9b386c78886823dcf47a29d64"
    },
    {
      "path": "products/f33dddf7-1c0e-4dd7-b782-df5dfc589744/ff8a4d3a-5d21-4730-9ec3-24a3d8f01785.png",
      "bytes": 2494887,
      "etag": "be1a41bdf4ddfd2fe9741c36ab969d7b"
    },
    {
      "path": "products/f59b6ede-3218-4ec2-b67f-3d6edb85f14b/118c5510-bd99-4ce3-802a-94dc54e1e095.png",
      "bytes": 1683069,
      "etag": "83fe0ac376fc85c46c2d727a87482baf"
    },
    {
      "path": "products/f59b6ede-3218-4ec2-b67f-3d6edb85f14b/d3c8f794-3481-4ef0-b327-1e3b167dc1b3.png",
      "bytes": 2202306,
      "etag": "6ac22f74f86f325b9656b545ce111494"
    },
    {
      "path": "products/f59b6ede-3218-4ec2-b67f-3d6edb85f14b/fdf0fed1-e6a2-4ba4-97e2-0f882b7360dc.png",
      "bytes": 1912017,
      "etag": "8ff40b24c4af4573b3a7092a4171c71f"
    },
    {
      "path": "products/f5c4fa6a-219f-41d6-bfec-da9f2fea74d1/4242fcbe-c20b-48b3-be93-7fa872e80e5b.png",
      "bytes": 1824263,
      "etag": "cc8d10c2098dc5549887de2f7e4d6aea"
    },
    {
      "path": "products/f5c4fa6a-219f-41d6-bfec-da9f2fea74d1/719996b2-91a5-44ea-9478-2ff660fe1cd5.png",
      "bytes": 1384357,
      "etag": "81e3eb8702396f2adcf1daac226ed010"
    },
    {
      "path": "products/f5c4fa6a-219f-41d6-bfec-da9f2fea74d1/95cf4e92-86e0-4ff9-82af-3d471cba3d3b.png",
      "bytes": 1414944,
      "etag": "430bb3d8a981d2016dbd49def5163716"
    },
    {
      "path": "products/f5c4fa6a-219f-41d6-bfec-da9f2fea74d1/c186561e-c1f8-49dc-9462-e1bba406870f.png",
      "bytes": 1421775,
      "etag": "7dd1a057380ebf26e870b74eddf4866a"
    },
    {
      "path": "products/f5c4fa6a-219f-41d6-bfec-da9f2fea74d1/dbbd48b7-b8ed-4906-b5c3-43327dc532c6.png",
      "bytes": 1419084,
      "etag": "8a8fb7a4840d9ca5c3f16aaf364cb54c"
    },
    {
      "path": "products/f5c4fa6a-219f-41d6-bfec-da9f2fea74d1/e6fa34ea-fabf-4d34-9d9c-03a08b6038be.png",
      "bytes": 2022089,
      "etag": "0cf1ac228c1a1b0d113c0ae1498f5932"
    },
    {
      "path": "products/f69fbb97-451e-4856-b4c5-948b20c65b82/00a8115d-809d-452e-a1c6-09e6cbd79292.png",
      "bytes": 1484472,
      "etag": "4b692f8c35c7a47b0433eaa3b18399ab"
    },
    {
      "path": "products/f69fbb97-451e-4856-b4c5-948b20c65b82/1720f608-2658-4b6d-a3a9-68bece710b7b.png",
      "bytes": 1562030,
      "etag": "ebaf13863a3dec3c3e93bcfd6649be2f"
    },
    {
      "path": "products/f69fbb97-451e-4856-b4c5-948b20c65b82/1f7dbbc1-cf1e-4c45-ba17-4d8f8ce9cc37.png",
      "bytes": 1406837,
      "etag": "ea9c8c4cad17186044c48af92c9e9238"
    },
    {
      "path": "products/f69fbb97-451e-4856-b4c5-948b20c65b82/32927648-867f-413d-ab54-1837c28e7e32.png",
      "bytes": 1382641,
      "etag": "f53cd2014ad83b8d0463950ae245d61c"
    },
    {
      "path": "products/f69fbb97-451e-4856-b4c5-948b20c65b82/34068451-211b-4994-bf3a-8e349119f70b.png",
      "bytes": 1674818,
      "etag": "f149a37960f36f9e58ba31bbd8994407"
    },
    {
      "path": "products/f69fbb97-451e-4856-b4c5-948b20c65b82/3bd8fe1f-d5e5-472d-8a54-9b6e700e02ab.png",
      "bytes": 1550868,
      "etag": "8a44e1c4e814b1e2b808e844c4562790"
    },
    {
      "path": "products/f69fbb97-451e-4856-b4c5-948b20c65b82/432118f7-3753-4e63-9513-8c11a4e40e96.png",
      "bytes": 1887656,
      "etag": "16167d7feb7e64e3bbaa1f460b51779d"
    },
    {
      "path": "products/f69fbb97-451e-4856-b4c5-948b20c65b82/557d7aa9-ab4f-49eb-a376-bdb890671c14.png",
      "bytes": 1506573,
      "etag": "14bf93ea40b4a3cbfbf31b0276b5bb1c"
    },
    {
      "path": "products/f69fbb97-451e-4856-b4c5-948b20c65b82/57b1e94b-fde2-4886-82bb-810c48e9c0e9.png",
      "bytes": 1826980,
      "etag": "71e6d196d84608ceb444506cf55d85fa"
    },
    {
      "path": "products/f69fbb97-451e-4856-b4c5-948b20c65b82/5842a5b8-44f5-46cf-bd60-c16631c17493.png",
      "bytes": 1871831,
      "etag": "ba965c86cffc969297f104e1d15f90d0"
    },
    {
      "path": "products/f69fbb97-451e-4856-b4c5-948b20c65b82/6930f735-beb7-47bd-a604-723b93f18892.png",
      "bytes": 1453899,
      "etag": "b9cae1b33e2198a03ce471d971f0186f"
    }
  ]
};
const {values} = parseArgs({options:{dir:{type:"string"}, "verify-only":{type:"boolean"}},strict:true,allowPositionals:false});
const root = resolve(values.dir ?? join(homedir(),"Documents","Beymert-Backup","cms-originals-20261130"));
const verifyOnly = values["verify-only"] === true;
const reportPath = join(root,"backup-manifest.json");
const base = "https://" + snapshot.projectRef + ".supabase.co/storage/v1/object/public/" + snapshot.bucket + "/";
const safePath = /^(?:(?:products|concepts)\/[0-9a-f-]{36}\/[0-9a-f-]{36}|gallery\/[0-9a-f-]{36})\.(?:png|jpe?g|webp|avif)$/i;

async function exists(p) {
  try { await lstat(p); return true; }
  catch(e) { if(e.code==="ENOENT") return false; throw e; }
}
async function checkedStat(p) {
  const s=await lstat(p);
  if(s.isSymbolicLink()) throw Error("Refusing symbolic link: "+p);
  return s;
}
async function destination(path) {
  const parts=path.split("/");
  let p=root;
  for(const part of parts.slice(0,-1)) {
    p=join(p,part);
    if(!verifyOnly && !(await exists(p))) await mkdir(p);
    if(!(await checkedStat(p)).isDirectory()) throw Error("Not a directory: "+p);
  }
  return join(p,parts.at(-1));
}
async function verifyFile(p,entry,sha) {
  const s=await checkedStat(p);
  if(!s.isFile() || s.size!==entry.bytes) throw Error("Size mismatch: "+entry.path);
  const md5=createHash("md5"), sha256=createHash("sha256");
  for await(const chunk of createReadStream(p)) { md5.update(chunk); sha256.update(chunk); }
  const actualMD5=md5.digest("hex"), actualSHA=sha256.digest("hex");
  if(actualMD5!==entry.etag) throw Error("Source ETag/MD5 mismatch: "+entry.path);
  if(sha!==undefined && sha!==actualSHA) throw Error("SHA-256 mismatch: "+entry.path);
  return {path:entry.path,bytes:entry.bytes,sourceEtag:entry.etag,sha256:actualSHA};
}
async function download(entry,p) {
  if(await exists(p)) return verifyFile(p,entry); // never overwrite conflicting files
  let lastError;
  for(let attempt=1;attempt<=3;attempt++) {
    const partial=p+"."+randomUUID()+".part";
    try {
      const url=base+entry.path.split("/").map(encodeURIComponent).join("/");
      const response=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(90000)});
      if(!response.ok || !response.body) {
        if(response.body) await response.body.cancel();
        throw Error("HTTP "+response.status);
      }
      await pipeline(Readable.fromWeb(response.body),createWriteStream(partial,{flags:"wx"}));
      const verified=await verifyFile(partial,entry);
      if(await exists(p)) throw Error("Destination appeared; refusing overwrite.");
      await rename(partial,p);
      return verified;
    } catch(e) {
      lastError=e;
      await rm(partial,{force:true});
      if(attempt<3) await new Promise(r=>setTimeout(r,attempt*1500));
    }
  }
  throw Error("Download failed: "+entry.path+": "+lastError?.message);
}
async function main() {
  const entries=snapshot.objects;
  if(entries.length!==snapshot.expectedCount || new Set(entries.map(x=>x.path)).size!==snapshot.expectedCount ||
     entries.reduce((s,x)=>s+x.bytes,0)!==snapshot.expectedBytes ||
     entries.some(x=>!safePath.test(x.path)||!Number.isSafeInteger(x.bytes)||x.bytes<=0||!/^[a-f0-9]{32}$/.test(x.etag))) {
    throw Error("Invalid embedded source manifest.");
  }
  console.log("BACKUP_MODE="+(verifyOnly?"VERIFY_ONLY_OFFLINE":"READ_ONLY_DOWNLOAD"));
  console.log("BACKUP_DIR="+root);
  console.log("EXPECTED_FILES="+snapshot.expectedCount);
  console.log("EXPECTED_BYTES="+snapshot.expectedBytes);
  if(!verifyOnly) await mkdir(root,{recursive:true});
  if(!(await checkedStat(root)).isDirectory()) throw Error("Backup path is not a directory.");
  let prior;
  if(await exists(reportPath)) {
    await checkedStat(reportPath);
    prior=JSON.parse(await readFile(reportPath,"utf8"));
    if(prior.snapshotDate!==snapshot.snapshotDate||prior.projectRef!==snapshot.projectRef||
       prior.bucket!==snapshot.bucket||prior.expectedCount!==snapshot.expectedCount||
       prior.expectedBytes!==snapshot.expectedBytes||!Array.isArray(prior.files)||
       prior.files.length!==snapshot.expectedCount) throw Error("Incompatible existing manifest.");
  } else if(verifyOnly) throw Error("Missing backup-manifest.json; download first.");
  const previous=new Map((prior?.files??[]).map(x=>[x.path,x]));
  if(prior && (previous.size!==snapshot.expectedCount||entries.some(x=>{
    const p=previous.get(x.path);
    return !p||p.bytes!==x.bytes||p.sourceEtag!==x.etag||!/^[a-f0-9]{64}$/.test(p.sha256);
  }))) throw Error("Invalid saved manifest entries.");
  const results=[];
  for(const entry of entries) {
    const p=await destination(entry.path), old=previous.get(entry.path);
    const r=verifyOnly?await verifyFile(p,entry,old.sha256):await download(entry,p);
    if(old&&r.sha256!==old.sha256) throw Error("Saved SHA-256 mismatch: "+entry.path);
    results.push(r);
    if(results.length%10===0||results.length===entries.length) console.log("VERIFIED="+results.length+"/"+entries.length);
  }
  const bytes=results.reduce((s,x)=>s+x.bytes,0);
  if(results.length!==snapshot.expectedCount||bytes!==snapshot.expectedBytes) throw Error("Final count/size mismatch.");
  if(!verifyOnly&&!prior) {
    const tmp=reportPath+"."+randomUUID()+".part";
    try {
      const report={schema:1,snapshotDate:snapshot.snapshotDate,projectRef:snapshot.projectRef,bucket:snapshot.bucket,
        expectedCount:snapshot.expectedCount,expectedBytes:snapshot.expectedBytes,verifiedAt:new Date().toISOString(),files:results};
      await writeFile(tmp,JSON.stringify(report,null,2)+"\n",{flag:"wx"});
      if(await exists(reportPath)) throw Error("Manifest appeared; refusing overwrite.");
      await rename(tmp,reportPath);
    } finally {await rm(tmp,{force:true});}
  }
  console.log("MANIFEST_SHA256="+createHash("sha256").update(await readFile(reportPath)).digest("hex"));
  console.log("BACKUP_FILES="+results.length);
  console.log("BACKUP_BYTES="+bytes);
  console.log("SOURCE_ETAG_MD5_MATCH=PASS");
  console.log("SHA256_"+(verifyOnly?"VERIFICATION":"RECORDED")+"=PASS");
  console.log("REMOTE_WRITES=0");
  console.log("REMOTE_DELETES=0");
  console.log("BACKUP_STATUS=PASS");
}
main().catch(e=>{console.error("BACKUP_STATUS=FAIL");console.error(e.message);process.exitCode=1;});
