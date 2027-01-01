"use client";

type ArchSpec = {
  title: string;
  caption: string;
};

const specs: Record<string, ArchSpec> = {
  lenet: {
    title: "Historical LeNet-5 Architecture (LeCun et al., 1998)",
    caption:
      "LeNet-5 learns 60,000 parameters. Each of the ten fixed output prototypes compares 84 features with a digit template.",
  },
  cnn: {
    title: "Convolutional Neural Network Classifier Pipeline",
    caption:
      "Schematic flow: spatial feature extraction (Conv + ReLU + Pool) gradually trades spatial resolution for semantic channel depth before global pooling and dense classification.",
  },
  conv: {
    title: "2D Convolution: Shared Kernel Sliding Across Input",
    caption:
      "One 3×3 filter scans every valid receptive field in the input grid, multiplying elementwise and summing into one output activation per spatial location.",
  },
  pool: {
    title: "Pooling, Stride & Receptive Field Growth",
    caption:
      "Downsampling with 2×2 stride-2 pooling halves spatial width and height while making downstream filters cover a wider region of the original image.",
  },
  alex: {
    title: "AlexNet Early Downsampling & Dual-Branch Pipeline",
    caption:
      "AlexNet (2012) begins with an 11×11 stride-4 filter on 224×224×3 images, followed by overlapping max pooling, ReLU, dropout, and three large dense layers.",
  },
  vgg: {
    title: "VGG-16 Uniform 3×3 Filter Stack",
    caption:
      "Two stacked 3×3 convolutions achieve a 5×5 effective receptive field with fewer parameters and an extra nonlinearity; spatial size halves across five max-pool stages while channels double (64 → 512).",
  },
  inception: {
    title: "Inception Multi-Scale Branch Module",
    caption:
      "Parallel 1×1, 3×3, 5×5, and pooling branches extract features at different spatial scales simultaneously; 1×1 bottlenecks shrink channels before expensive 3×3 and 5×5 convolutions.",
  },
  resnet: {
    title: "ResNet Residual Block & Identity/Projection Shortcut",
    caption:
      "Adding input x directly to F(x) lets gradients flow unhindered through the identity highway (1 + ∂F/∂x). Projection 1×1 shortcuts align shapes when channels or stride change.",
  },
  skip: {
    title: "Residual Connection Signal & Gradient Highway",
    caption:
      "The skip path preserves the original signal and supplies a direct gradient term of 1 during backpropagation, preventing vanishing gradients across deep stacks.",
  },
  densenet: {
    title: "DenseNet Block: Channel Concatenation & Feature Reuse",
    caption:
      "Unlike ResNet addition, DenseNet concatenates every layer's k new feature maps onto all preceding maps (H₀, H₁, H₂...), then compresses channels with a 1×1 Transition layer.",
  },
  mobile: {
    title: "MobileNet Depthwise Separable Convolution",
    caption:
      "Factorizes a full 3×3 convolution into a per-channel 3×3 spatial filter (depthwise) followed by a 1×1 channel-mixing filter (pointwise), cutting FLOPs by ~8–9×.",
  },
  efficientnet: {
    title: "EfficientNet Compound Scaling",
    caption:
      "Balances network depth (layers), width (channels), and input resolution together under a fixed compute budget instead of scaling only one dimension.",
  },
  grouped: {
    title: "Standard vs. Grouped vs. Depthwise Convolution",
    caption:
      "Groups partition input and output channels into independent blocks; when groups = C_in, each channel receives its own isolated spatial filter.",
  },
  transposed: {
    title: "Transposed Convolution Upsampling",
    caption:
      "Each input pixel scales a learned kernel and stamps overlapping contributions onto a higher-resolution output canvas.",
  },
  dimensions: {
    title: "1D, 2D, and 3D Convolutions Across Data Modalities",
    caption:
      "1D slides along sequence time, 2D slides across image height and width, and 3D slides across height, width, and depth/frames.",
  },
  neuron: {
    title: "Artificial Neuron: Weighted Sum & Nonlinear Activation",
    caption:
      "Inputs x_i multiply weights w_i, add bias b, and pass through an activation function φ(z) to produce the neuron's output.",
  },
  dense: {
    title: "Fully Connected (Linear) Layer Matrix Mapping",
    caption:
      "Every output unit connects to all d_in inputs via weight matrix W ∈ R^{d_out × d_in} plus bias vector b ∈ R^{d_out}.",
  },
  mlp: {
    title: "Multilayer Perceptron: Forward Pass & Backpropagation",
    caption:
      "Forward propagation computes hidden activations layer by layer; backpropagation applies the chain rule in reverse to compute parameter gradients.",
  },
  forward: {
    title: "Forward Propagation Through Hidden Layers",
    caption:
      "Inputs transform successively through affine projections and nonlinearities until the final head produces predictions and loss.",
  },
  backprop: {
    title: "Backpropagation & Chain Rule Gradient Flow",
    caption:
      "Local derivatives multiply along the reverse computational graph, attributing loss sensitivity back to every weight and bias.",
  },
  rnn: {
    title: "Recurrent Neural Network Unrolled Over Time",
    caption:
      "The same recurrent cell (W_xh, W_hh) repeats at each time step t, passing hidden state h_t forward across the sequence.",
  },
  bptt: {
    title: "Backpropagation Through Time (BPTT)",
    caption:
      "Gradients flow backward from later time steps to earlier ones through repeated multiplications by W_hh^T, causing vanishing or exploding gradients over long spans.",
  },
  stacked: {
    title: "Stacked Multi-Layer Recurrent Network",
    caption:
      "Information flows both horizontally across time steps and vertically from lower recurrent layers to higher abstract layers.",
  },
  lstm: {
    title: "LSTM Cell: Forget, Input, Candidate & Output Gates",
    caption:
      "An explicit cell-state conveyor c_t runs across the top with additive updates controlled by forget (f_t) and input (i_t) gates, separated from hidden output h_t.",
  },
  gru: {
    title: "GRU Cell: Reset & Update Gates",
    caption:
      "Merges cell and hidden state into a single vector h_t, using update gate z_t to interpolate between previous memory and a reset-gated candidate.",
  },
  bidirectional: {
    title: "Bidirectional RNN: Forward & Backward Context",
    caption:
      "Concatenates left-to-right state h⃗_t and right-to-left state h←_t so each position sees full past and future context.",
  },
  seq2seq: {
    title: "Sequence-to-Sequence Encoder–Decoder Architecture",
    caption:
      "An encoder compresses the source sequence into states that condition an autoregressive decoder predicting one target token at a time.",
  },
  embedding: {
    title: "Token Embeddings & Positional Encoding",
    caption:
      "Discrete token IDs look up dense vectors in E ∈ R^{V×d}, then add positional vectors so attention layers know token order.",
  },
  qkv: {
    title: "Query, Key, and Value Projections",
    caption:
      "Each token vector splits into Query (what I seek), Key (what I advertise), and Value (what I pass along) via learned linear matrices W_Q, W_K, W_V.",
  },
  attention: {
    title: "Scaled Dot-Product Attention",
    caption:
      "Computes QK^T / √d_k similarity scores, normalizes row-wise with softmax into attention weights, and produces a weighted sum of Value vectors.",
  },
  heads: {
    title: "Multi-Head Attention",
    caption:
      "Runs h parallel attention heads in lower-dimensional subspaces (d_k = d_model / h), then concatenates and mixes them with W_O.",
  },
  mask: {
    title: "Causal Masking & Cross-Attention Alignment",
    caption:
      "Upper-triangular −∞ masking prevents future token leakage during decoding; cross-attention aligns decoder queries with encoder keys/values.",
  },
  crossattention: {
    title: "Cross-Attention Between Decoder and Source",
    caption:
      "Decoder hidden states form Queries while encoder outputs supply Keys and Values, producing an alignment matrix of shape (T_target × T_source).",
  },
  transformer: {
    title: "Transformer Block: Attention, Residuals, LayerNorm & FFN",
    caption:
      "Combines multi-head attention and a position-wise feed-forward network (d → 4d → d), each wrapped in residual addition and LayerNorm.",
  },
  bert: {
    title: "BERT: Bidirectional Encoder-Only Masked Language Model",
    caption:
      "Reads unmasked surrounding tokens in both directions simultaneously to predict masked [MASK] tokens and classify sequences via [CLS].",
  },
  gpt: {
    title: "GPT: Causal Decoder-Only Autoregressive Transformer",
    caption:
      "Applies causal self-attention so position t only attends to ≤ t, predicting the shifted next token x_{t+1} across the entire context window.",
  },
  vit: {
    title: "Vision Transformer (ViT): Image Patches as Tokens",
    caption:
      "Splits an image into non-overlapping P×P patches, flattens and linearly projects each into d-dimensional patch embeddings plus [CLS] and position embeddings.",
  },
  transfer: {
    title: "Transfer Learning: Frozen Backbone vs. Fine-Tuning",
    caption:
      "Reuses pretrained feature layers trained on large corpora, replacing the classification head and optionally unfreezing upper blocks at a smaller learning rate.",
  },
  ae: {
    title: "Autoencoder: Compression Bottleneck & Reconstruction",
    caption:
      "Compresses input x into a low-dimensional latent code z = E(x) and reconstructs x̂ = D(z) by minimizing reconstruction loss.",
  },
  denoise: {
    title: "Denoising Autoencoder",
    caption:
      "Corrupts clean input x into x̃ before encoding, forcing the decoder to recover clean structure rather than learning a trivial identity copy.",
  },
  vae: {
    title: "Variational Autoencoder (VAE) & Reparameterization Trick",
    caption:
      "Encoder outputs distribution parameters μ and log σ²; sampling z = μ + σ ⊙ ε keeps gradients flowing while KL divergence regularizes the latent prior.",
  },
  gan: {
    title: "Generative Adversarial Network (GAN): Minimax Game",
    caption:
      "Generator G maps noise z to synthetic samples G(z) to fool Discriminator D, while D learns to separate real data x from fake G(z).",
  },
  diffusion: {
    title: "Diffusion Model: Forward Noising & Reverse Denoising",
    caption:
      "Gradually adds Gaussian noise in the forward process (x₀ → x_T) and trains a denoiser ε_θ(x_t, t) to iteratively reconstruct data from pure noise.",
  },
  "ml-ensemble": {
    title: "Bagging vs. Boosting Ensemble Topology",
    caption:
      "Bagging trains diverse trees in parallel on bootstrap samples and averages; boosting trains weak trees sequentially to correct residual errors.",
  },
};

function Box({
  x,
  y,
  w,
  h,
  title,
  sub,
  shape,
  tone = "accent",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  shape?: string;
  tone?: "accent" | "cyan" | "amber" | "green" | "layer";
}) {
  const stroke = tone === "layer" ? "var(--rule)" : `var(--${tone})`;
  const fill =
    tone === "layer"
      ? "var(--layer)"
      : `color-mix(in srgb, var(--${tone}) 14%, var(--panel))`;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="10"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.6"
      />
      <text
        x={x + w / 2}
        y={y + (sub ? h / 2 - 6 : h / 2 + 4)}
        textAnchor="middle"
        fill="var(--ink)"
        fontSize="12.5"
        fontWeight="700"
      >
        {title}
      </text>
      {sub && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 11}
          textAnchor="middle"
          fill="var(--muted)"
          fontSize="10.5"
        >
          {sub}
        </text>
      )}
      {shape && (
        <text
          x={x + w / 2}
          y={y + h + 16}
          textAnchor="middle"
          fill="var(--cyan)"
          fontSize="10.5"
          fontFamily="var(--mono)"
          fontWeight="600"
        >
          {shape}
        </text>
      )}
    </g>
  );
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  color = "var(--muted)",
  dashed = false,
}: {
  x1: number | string;
  y1: number | string;
  x2: number | string;
  y2: number | string;
  color?: string;
  dashed?: boolean;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth="1.8"
      strokeDasharray={dashed ? "4 3" : undefined}
      markerEnd="url(#arch-arrow)"
    />
  );
}

function FeatureStack({
  x,
  y,
  w,
  h,
  layers,
  color,
  label,
  sub,
  shape,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  layers: number;
  color: string;
  label: string;
  sub: string;
  shape: string;
}) {
  return (
    <g>
      <text
        x={x + w / 2 + (layers - 1) * 3}
        y={y - 26}
        textAnchor="middle"
        fill="var(--ink)"
        fontSize="12"
        fontWeight="700"
      >
        {label}
      </text>
      <text
        x={x + w / 2 + (layers - 1) * 3}
        y={y - 12}
        textAnchor="middle"
        fill="var(--muted)"
        fontSize="10"
      >
        {sub}
      </text>
      {Array.from({ length: layers }, (_, i) => (
        <rect
          key={i}
          transform={`translate(${x + i * 5} ${y + 13 + i * 2}) skewY(-23)`}
          width={w}
          height={h}
          rx="3"
          fill={`color-mix(in srgb, ${color} ${60 + i * 7}%,var(--panel))`}
          stroke={`color-mix(in srgb, ${color} 48%,white)`}
          strokeWidth="1.25"
        />
      ))}
      <text
        x={x + w / 2 + (layers - 1) * 2.5}
        y={y + h + layers * 2 + 27}
        textAnchor="middle"
        fill="var(--cyan)"
        fontSize="10.5"
        fontFamily="var(--mono)"
        fontWeight="600"
      >
        {shape}
      </text>
    </g>
  );
}

function RenderSvg({ name }: { name: string }) {
  if (name === "lenet") {
    return (
      <svg viewBox="0 0 800 200" role="img" aria-label={specs.lenet.title}>
        <defs>
          <marker
            id="arch-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M0 1L10 5L0 9z" fill="var(--muted)" />
          </marker>
        </defs>
        {/* Digit 3 input */}
        <rect
          x="16"
          y="78"
          width="68"
          height="68"
          rx="10"
          fill="#0b0d17"
          stroke="var(--rule)"
          strokeWidth="1.6"
        />
        <path
          d="M35 99 Q45 88 61 94 Q71 102 46 112 C77 104 62 140 33 130"
          stroke="white"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
        />
        <text
          x="50"
          y="64"
          textAnchor="middle"
          fill="var(--ink)"
          fontSize="12"
          fontWeight="700"
        >
          Input
        </text>
        <text
          x="50"
          y="168"
          textAnchor="middle"
          fill="var(--cyan)"
          fontSize="10.5"
          fontFamily="var(--mono)"
          fontWeight="600"
        >
          32×32×1
        </text>
        <Arrow x1="88" y1="112" x2="108" y2="112" />

        <FeatureStack
          x={114}
          y={66}
          w={48}
          h={80}
          layers={5}
          color="var(--accent)"
          label="C1 Conv"
          sub="5×5 · 156p"
          shape="28×28×6"
        />
        <Arrow x1="188" y1="112" x2="210" y2="112" />

        <FeatureStack
          x={216}
          y={82}
          w={34}
          h={56}
          layers={4}
          color="var(--cyan)"
          label="S2 Pool"
          sub="2×2 · 12p"
          shape="14×14×6"
        />
        <Arrow x1="270" y1="112" x2="294" y2="112" />

        <FeatureStack
          x={300}
          y={68}
          w={42}
          h={70}
          layers={6}
          color="var(--accent)"
          label="C3 Conv"
          sub="5×5 · 1,516p"
          shape="10×10×16"
        />
        <Arrow x1="374" y1="112" x2="398" y2="112" />

        <FeatureStack
          x={404}
          y={88}
          w={30}
          h={44}
          layers={5}
          color="var(--cyan)"
          label="S4 Pool"
          sub="2×2 · 32p"
          shape="5×5×16"
        />
        <Arrow x1="460" y1="112" x2="484" y2="112" />

        <FeatureStack
          x={490}
          y={76}
          w={34}
          h={62}
          layers={6}
          color="var(--accent)"
          label="C5 Conv"
          sub="5×5 · 48.1K"
          shape="1×1×120"
        />
        <Arrow x1="556" y1="112" x2="584" y2="112" />

        {/* F6 & Output */}
        <text
          x="618"
          y="50"
          textAnchor="middle"
          fill="var(--ink)"
          fontSize="12"
          fontWeight="700"
        >
          F6 Dense
        </text>
        <text
          x="618"
          y="63"
          textAnchor="middle"
          fill="var(--muted)"
          fontSize="10"
        >
          10,164p
        </text>
        <text
          x="742"
          y="50"
          textAnchor="middle"
          fill="var(--ink)"
          fontSize="12"
          fontWeight="700"
        >
          Output
        </text>
        <text
          x="742"
          y="63"
          textAnchor="middle"
          fill="var(--muted)"
          fontSize="10"
        >
          RBF · fixed
        </text>

        {[78, 102, 126, 150].map((y1, i) =>
          [86, 114, 142].map((y2, j) => (
            <line
              key={`${i}-${j}`}
              x1="618"
              y1={y1}
              x2="742"
              y2={y2}
              stroke="var(--rule)"
              strokeWidth="1.2"
            />
          )),
        )}
        {[78, 102, 126, 150].map((cy, i) => (
          <circle
            key={i}
            cx="618"
            cy={cy}
            r="7"
            fill="var(--amber)"
            stroke="var(--panel)"
            strokeWidth="1.5"
          />
        ))}
        {[86, 114, 142].map((cy, i) => (
          <circle
            key={i}
            cx="742"
            cy={cy}
            r="8"
            fill={i === 1 ? "var(--green)" : "var(--accent)"}
            stroke="var(--panel)"
            strokeWidth="1.5"
          />
        ))}
        <text
          x="618"
          y="176"
          textAnchor="middle"
          fill="var(--cyan)"
          fontSize="10.5"
          fontFamily="var(--mono)"
          fontWeight="600"
        >
          84
        </text>
        <text
          x="742"
          y="176"
          textAnchor="middle"
          fill="var(--cyan)"
          fontSize="10.5"
          fontFamily="var(--mono)"
          fontWeight="600"
        >
          10 classes
        </text>
      </svg>
    );
  }

  if (name === "resnet" || name === "skip") {
    return (
      <svg viewBox="0 0 760 220" role="img" aria-label={specs[name].title}>
        <defs>
          <marker
            id="arch-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M0 1L10 5L0 9z" fill="var(--muted)" />
          </marker>
        </defs>
        <Box
          x={20}
          y={96}
          w={90}
          h={52}
          title="Input x"
          shape="C × H × W"
          tone="cyan"
        />
        <Arrow x1="112" y1="122" x2="176" y2="122" />
        <Box
          x={182}
          y={96}
          w={132}
          h={52}
          title="Conv 3×3 + BN"
          sub="ReLU"
          tone="accent"
        />
        <Arrow x1="316" y1="122" x2="368" y2="122" />
        <Box
          x={374}
          y={96}
          w={132}
          h={52}
          title="Conv 3×3 + BN"
          sub="Residual F(x)"
          tone="accent"
        />
        <Arrow x1="508" y1="122" x2="564" y2="122" />
        <circle
          cx="586"
          cy="122"
          r="20"
          fill="var(--tint)"
          stroke="var(--amber)"
          strokeWidth="2"
        />
        <text
          x="586"
          y="127"
          textAnchor="middle"
          fill="var(--ink)"
          fontSize="18"
          fontWeight="700"
        >
          +
        </text>
        <Arrow x1="608" y1="122" x2="646" y2="122" />
        <Box
          x={652}
          y={96}
          w={92}
          h={52}
          title="ReLU"
          sub="F(x) + x"
          tone="green"
        />
        {/* Identity skip curve */}
        <path
          d="M 142 122 C 142 32, 586 32, 586 98"
          fill="none"
          stroke="var(--amber)"
          strokeWidth="2.4"
          markerEnd="url(#arch-arrow)"
        />
        <rect
          x="275"
          y="20"
          width="180"
          height="26"
          rx="8"
          fill="var(--panel)"
          stroke="var(--amber)"
        />
        <text
          x="365"
          y="37"
          textAnchor="middle"
          fill="var(--amber)"
          fontSize="11.5"
          fontWeight="700"
        >
          Identity Shortcut (1 + ∂F/∂x)
        </text>
      </svg>
    );
  }

  if (name === "lstm" || name === "gru") {
    const isGru = name === "gru";
    return (
      <svg viewBox="0 0 780 240" role="img" aria-label={specs[name].title}>
        <defs>
          <marker
            id="arch-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M0 1L10 5L0 9z" fill="var(--muted)" />
          </marker>
        </defs>
        <rect
          x="130"
          y="24"
          width="520"
          height="180"
          rx="16"
          fill="var(--bg-elevated)"
          stroke="var(--border)"
          strokeWidth="1.5"
        />
        {!isGru ? (
          <>
            <Box x={18} y={38} w={86} h={42} title="Cell c_{t-1}" tone="cyan" />
            <Box
              x={18}
              y={144}
              w={86}
              h={42}
              title="Hidden h_{t-1}"
              tone="layer"
            />
            <Box x={18} y={196} w={86} h={34} title="Input x_t" tone="amber" />
            <line
              x1="106"
              y1="59"
              x2="670"
              y2="59"
              stroke="var(--cyan)"
              strokeWidth="2.5"
              markerEnd="url(#arch-arrow)"
            />
            <Box
              x={170}
              y={118}
              w={92}
              h={46}
              title="Forget f_t"
              sub="σ(W_f[h,x])"
              tone="accent"
            />
            <Box
              x={288}
              y={118}
              w={92}
              h={46}
              title="Input i_t"
              sub="σ(W_i[h,x])"
              tone="accent"
            />
            <Box
              x={402}
              y={118}
              w={98}
              h={46}
              title="Cand g_t"
              sub="tanh(W_g[h,x])"
              tone="amber"
            />
            <Box
              x={524}
              y={118}
              w={96}
              h={46}
              title="Output o_t"
              sub="σ(W_o[h,x])"
              tone="green"
            />
            <circle
              cx="216"
              cy="59"
              r="13"
              fill="var(--panel)"
              stroke="var(--cyan)"
              strokeWidth="2"
            />
            <text
              x="216"
              y="64"
              textAnchor="middle"
              fill="var(--ink)"
              fontSize="14"
              fontWeight="700"
            >
              ×
            </text>
            <circle
              cx="385"
              cy="59"
              r="13"
              fill="var(--panel)"
              stroke="var(--green)"
              strokeWidth="2"
            />
            <text
              x="385"
              y="64"
              textAnchor="middle"
              fill="var(--ink)"
              fontSize="15"
              fontWeight="700"
            >
              +
            </text>
            <Arrow x1="216" y1="118" x2="216" y2="74" color="var(--accent)" />
            <Arrow x1="350" y1="118" x2="380" y2="74" color="var(--amber)" />
            <Box x={674} y={38} w={86} h={42} title="Cell c_t" tone="cyan" />
            <Box
              x={674}
              y={120}
              w={86}
              h={46}
              title="Hidden h_t"
              sub="o_t · tanh(c_t)"
              tone="green"
            />
            <Arrow x1="620" y1="141" x2="670" y2="141" color="var(--green)" />
          </>
        ) : (
          <>
            <Box
              x={18}
              y={64}
              w={88}
              h={46}
              title="Hidden h_{t-1}"
              tone="cyan"
            />
            <Box x={18} y={144} w={88} h={42} title="Input x_t" tone="amber" />
            <Box
              x={175}
              y={128}
              w={106}
              h={48}
              title="Reset r_t"
              sub="σ(W_r[h,x])"
              tone="accent"
            />
            <Box
              x={315}
              y={128}
              w={106}
              h={48}
              title="Update z_t"
              sub="σ(W_z[h,x])"
              tone="cyan"
            />
            <Box
              x={455}
              y={128}
              w={116}
              h={48}
              title="Candidate h̃_t"
              sub="tanh(W[r·h, x])"
              tone="amber"
            />
            <line
              x1="108"
              y1="87"
              x2="670"
              y2="87"
              stroke="var(--cyan)"
              strokeWidth="2.4"
              markerEnd="url(#arch-arrow)"
            />
            <Arrow x1="513" y1="128" x2="578" y2="96" color="var(--amber)" />
            <Box
              x={674}
              y={64}
              w={88}
              h={48}
              title="New h_t"
              sub="Interpolated"
              tone="green"
            />
          </>
        )}
      </svg>
    );
  }

  if (
    [
      "attention",
      "qkv",
      "heads",
      "mask",
      "crossattention",
      "transformer",
      "bert",
      "gpt",
      "vit",
    ].includes(name)
  ) {
    const isVit = name === "vit";
    const isBert = name === "bert";
    const isGpt = name === "gpt";
    return (
      <svg viewBox="0 0 820 225" role="img" aria-label={specs[name].title}>
        <defs>
          <marker
            id="arch-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M0 1L10 5L0 9z" fill="var(--muted)" />
          </marker>
        </defs>
        {isVit ? (
          <>
            <Box
              x={16}
              y={76}
              w={110}
              h={64}
              title="Image"
              sub="P×P Patches"
              shape="H×W×3"
              tone="amber"
            />
            <Arrow x1="128" y1="108" x2="164" y2="108" />
            <Box
              x={170}
              y={76}
              w={135}
              h={64}
              title="Patch Embed"
              sub="+ [CLS] + Pos"
              shape="(N+1)×d"
              tone="cyan"
            />
            <Arrow x1="307" y1="108" x2="344" y2="108" />
            <Box
              x={350}
              y={62}
              w={180}
              h={92}
              title="Transformer Encoder"
              sub="LN → MHA → LN → FFN"
              shape="× L layers"
              tone="accent"
            />
            <Arrow x1="532" y1="108" x2="574" y2="108" />
            <Box
              x={580}
              y={76}
              w={115}
              h={64}
              title="[CLS] Head"
              sub="Linear MLP"
              shape="Classes"
              tone="green"
            />
          </>
        ) : (
          <>
            <Box
              x={16}
              y={76}
              w={118}
              h={64}
              title={
                isBert
                  ? "[CLS] Tok [MASK]"
                  : isGpt
                    ? "Causal Prefix"
                    : "Tokens + Pos"
              }
              sub="Embeddings"
              shape="T × d"
              tone="cyan"
            />
            <Arrow x1="136" y1="108" x2="168" y2="108" />
            <Box
              x={174}
              y={40}
              w={128}
              h={40}
              title="Query (Q)"
              shape="T × d_k"
              tone="amber"
            />
            <Box
              x={174}
              y={88}
              w={128}
              h={40}
              title="Key (K)"
              shape="T × d_k"
              tone="accent"
            />
            <Box
              x={174}
              y={136}
              w={128}
              h={40}
              title="Value (V)"
              shape="T × d_v"
              tone="cyan"
            />
            <Arrow x1="304" y1="60" x2="344" y2="92" />
            <Arrow x1="304" y1="108" x2="344" y2="108" />
            <Arrow x1="304" y1="156" x2="344" y2="124" />
            <Box
              x={350}
              y={66}
              w={165}
              h={84}
              title={
                name === "mask" || isGpt
                  ? "Causal Attention"
                  : name === "crossattention"
                    ? "Cross-Attention"
                    : "Scaled Attention"
              }
              sub={isGpt ? "Mask(QK^T / √d) V" : "softmax(QK^T / √d) V"}
              shape={name === "heads" ? "h heads · W_O" : "T × d_v"}
              tone="accent"
            />
            <Arrow x1="517" y1="108" x2="554" y2="108" />
            <Box
              x={560}
              y={76}
              w={122}
              h={64}
              title="Add & Norm"
              sub="FFN (d → 4d → d)"
              shape="T × d"
              tone="layer"
            />
            <Arrow x1="684" y1="108" x2="714" y2="108" />
            <Box
              x={720}
              y={76}
              w={86}
              h={64}
              title={isBert ? "MLM" : isGpt ? "Next Tok" : "Output"}
              sub="Logits"
              shape="T × V"
              tone="green"
            />
          </>
        )}
      </svg>
    );
  }

  if (["vae", "ae", "denoise", "gan", "diffusion"].includes(name)) {
    return (
      <svg viewBox="0 0 800 215" role="img" aria-label={specs[name].title}>
        <defs>
          <marker
            id="arch-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M0 1L10 5L0 9z" fill="var(--muted)" />
          </marker>
        </defs>
        {name === "gan" ? (
          <>
            <Box
              x={20}
              y={76}
              w={106}
              h={58}
              title="Noise z"
              sub="z ~ N(0, I)"
              tone="cyan"
            />
            <Arrow x1="128" y1="105" x2="168" y2="105" />
            <Box
              x={174}
              y={76}
              w={132}
              h={58}
              title="Generator G"
              sub="Upsampling net"
              tone="accent"
            />
            <Arrow x1="308" y1="105" x2="352" y2="105" />
            <Box x={358} y={40} w={118} h={52} title="Fake G(z)" tone="amber" />
            <Box x={358} y={118} w={118} h={52} title="Real x" tone="green" />
            <Arrow x1="478" y1="66" x2="528" y2="94" />
            <Arrow x1="478" y1="144" x2="528" y2="116" />
            <Box
              x={534}
              y={76}
              w={134}
              h={58}
              title="Discriminator D"
              sub="Real vs. Fake"
              tone="accent"
            />
            <Arrow x1="670" y1="105" x2="704" y2="105" />
            <Box
              x={710}
              y={76}
              w={74}
              h={58}
              title="P(real)"
              sub="0..1"
              tone="cyan"
            />
          </>
        ) : name === "diffusion" ? (
          <>
            <Box
              x={20}
              y={74}
              w={110}
              h={60}
              title="Clean x₀"
              sub="Data sample"
              tone="green"
            />
            <Arrow x1="132" y1="94" x2="196" y2="94" color="var(--amber)" />
            <Box
              x={202}
              y={74}
              w={156}
              h={60}
              title="Forward Noising"
              sub="√ᾱ_t x₀ + √(1-ᾱ_t) ε"
              tone="amber"
            />
            <Arrow x1="360" y1="94" x2="424" y2="94" color="var(--amber)" />
            <Box
              x={430}
              y={74}
              w={122}
              h={60}
              title="Noisy x_T"
              sub="≈ N(0, I)"
              tone="cyan"
            />
            <path
              d="M 491 136 C 491 184, 240 184, 100 136"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.2"
              markerEnd="url(#arch-arrow)"
            />
            <rect
              x="215"
              y="162"
              width="230"
              height="26"
              rx="8"
              fill="var(--panel)"
              stroke="var(--accent)"
            />
            <text
              x="330"
              y="179"
              textAnchor="middle"
              fill="var(--ink)"
              fontSize="11.5"
              fontWeight="600"
            >
              Learned Reverse Denoising ε_θ(x_t, t)
            </text>
          </>
        ) : (
          <>
            <Box
              x={20}
              y={74}
              w={118}
              h={60}
              title={name === "denoise" ? "Corrupt x̃" : "Input x"}
              sub={name === "denoise" ? "x + noise" : "Data space"}
              tone="cyan"
            />
            <Arrow x1="140" y1="104" x2="180" y2="104" />
            <Box
              x={186}
              y={74}
              w={132}
              h={60}
              title="Encoder q(z|x)"
              sub="Downsample"
              tone="accent"
            />
            <Arrow x1="320" y1="104" x2="360" y2="104" />
            <Box
              x={366}
              y={66}
              w={136}
              h={76}
              title={name === "vae" ? "μ, log σ²" : "Latent z"}
              sub={name === "vae" ? "z = μ + σ ⊙ ε" : "Bottleneck"}
              shape={name === "vae" ? "+ KL Loss" : "dim(z) ≪ dim(x)"}
              tone="amber"
            />
            <Arrow x1="504" y1="104" x2="544" y2="104" />
            <Box
              x={550}
              y={74}
              w={122}
              h={60}
              title="Decoder p(x|z)"
              sub="Reconstruct"
              tone="accent"
            />
            <Arrow x1="674" y1="104" x2="704" y2="104" />
            <Box
              x={710}
              y={74}
              w={74}
              h={60}
              title="Output x̂"
              sub="MSE"
              tone="green"
            />
          </>
        )}
      </svg>
    );
  }

  if (
    [
      "inception",
      "densenet",
      "mobile",
      "efficientnet",
      "vgg",
      "alex",
      "cnn",
    ].includes(name)
  ) {
    return (
      <svg viewBox="0 0 820 220" role="img" aria-label={specs[name].title}>
        <defs>
          <marker
            id="arch-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M0 1L10 5L0 9z" fill="var(--muted)" />
          </marker>
        </defs>
        {name === "inception" ? (
          <>
            <Box
              x={20}
              y={84}
              w={106}
              h={54}
              title="Input Maps"
              shape="H×W×C_in"
              tone="cyan"
            />
            <Arrow x1="128" y1="111" x2="188" y2="40" />
            <Arrow x1="128" y1="111" x2="188" y2="90" />
            <Arrow x1="128" y1="111" x2="188" y2="136" />
            <Arrow x1="128" y1="111" x2="188" y2="182" />
            <Box x={194} y={16} w={156} h={38} title="1×1 Conv" tone="accent" />
            <Box
              x={194}
              y={64}
              w={156}
              h={38}
              title="1×1 → 3×3 Conv"
              tone="accent"
            />
            <Box
              x={194}
              y={112}
              w={156}
              h={38}
              title="1×1 → 5×5 Conv"
              tone="amber"
            />
            <Box
              x={194}
              y={160}
              w={156}
              h={38}
              title="3×3 Pool → 1×1"
              tone="cyan"
            />
            <Arrow x1="352" y1="35" x2="430" y2="104" />
            <Arrow x1="352" y1="83" x2="430" y2="108" />
            <Arrow x1="352" y1="131" x2="430" y2="112" />
            <Arrow x1="352" y1="179" x2="430" y2="116" />
            <Box
              x={436}
              y={76}
              w={164}
              h={68}
              title="Channel Concat"
              sub="Multi-scale stack"
              shape="H×W×ΣC_b"
              tone="green"
            />
          </>
        ) : name === "densenet" ? (
          <>
            <Box
              x={20}
              y={84}
              w={92}
              h={56}
              title="x₀"
              shape="k₀"
              tone="cyan"
            />
            <Arrow x1="114" y1="112" x2="162" y2="112" />
            <Box
              x={168}
              y={84}
              w={110}
              h={56}
              title="Layer 1"
              sub="Concat"
              shape="k₀ + k"
              tone="accent"
            />
            <Arrow x1="280" y1="112" x2="328" y2="112" />
            <Box
              x={334}
              y={84}
              w={110}
              h={56}
              title="Layer 2"
              sub="Concat"
              shape="k₀ + 2k"
              tone="accent"
            />
            <Arrow x1="446" y1="112" x2="494" y2="112" />
            <Box
              x={500}
              y={84}
              w={110}
              h={56}
              title="Layer 3"
              sub="Concat"
              shape="k₀ + 3k"
              tone="amber"
            />
            <Arrow x1="612" y1="112" x2="656" y2="112" />
            <Box
              x={662}
              y={84}
              w={132}
              h={56}
              title="Transition"
              sub="1×1 + Pool"
              shape="θ · C"
              tone="green"
            />
            <path
              d="M 66 84 C 140 24, 310 24, 389 84"
              fill="none"
              stroke="var(--cyan)"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <path
              d="M 66 84 C 210 8, 460 8, 555 84"
              fill="none"
              stroke="var(--cyan)"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <path
              d="M 223 84 C 310 30, 470 30, 555 84"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
          </>
        ) : name === "mobile" ? (
          <>
            <Box
              x={20}
              y={76}
              w={120}
              h={64}
              title="Input"
              shape="H×W×C_in"
              tone="cyan"
            />
            <Arrow x1="142" y1="108" x2="188" y2="108" />
            <Box
              x={194}
              y={76}
              w={175}
              h={64}
              title="Depthwise 3×3"
              sub="1 filter per channel"
              shape="C_in × 9 params"
              tone="accent"
            />
            <Arrow x1="371" y1="108" x2="416" y2="108" />
            <Box
              x={422}
              y={76}
              w={175}
              h={64}
              title="Pointwise 1×1"
              sub="Mixes channels"
              shape="C_in × C_out"
              tone="amber"
            />
            <Arrow x1="599" y1="108" x2="644" y2="108" />
            <Box
              x={650}
              y={76}
              w={140}
              h={64}
              title="Output Maps"
              shape="H×W×C_out"
              tone="green"
            />
          </>
        ) : (
          <>
            <Box
              x={18}
              y={76}
              w={104}
              h={64}
              title="Input"
              sub={name === "cnn" ? "32×32×3" : "224×224×3"}
              tone="cyan"
            />
            <Arrow x1="124" y1="108" x2="160" y2="108" />
            <Box
              x={166}
              y={76}
              w={138}
              h={64}
              title={
                name === "vgg"
                  ? "2× Conv 3×3"
                  : name === "alex"
                    ? "Conv 11×11 s4"
                    : "Conv + ReLU"
              }
              sub="Stage 1"
              shape={name === "vgg" ? "64 ch" : ""}
              tone="accent"
            />
            <Arrow x1="306" y1="108" x2="342" y2="108" />
            <Box
              x={348}
              y={76}
              w={136}
              h={64}
              title="Pool + Conv"
              sub="Stage 2–4"
              shape={name === "vgg" ? "128→512" : "Downsample"}
              tone="accent"
            />
            <Arrow x1="486" y1="108" x2="522" y2="108" />
            <Box
              x={528}
              y={76}
              w={128}
              h={64}
              title={name === "efficientnet" ? "Global Pool" : "Flatten"}
              sub={name === "efficientnet" ? "MBConv features" : "Dense head"}
              tone="amber"
            />
            <Arrow x1="658" y1="108" x2="692" y2="108" />
            <Box
              x={698}
              y={76}
              w={104}
              h={64}
              title="Dense Head"
              sub="Logits"
              tone="green"
            />
          </>
        )}
      </svg>
    );
  }

  const traces: Record<string, string[]> = {
    neuron: [
      "Input|x = (2, 3)",
      "Weights|w = (1, −1)",
      "Add bias|2 − 3 + 2 = 1",
      "ReLU|max(0, 1) = 1",
    ],
    dense: [
      "Batch|8 × 4",
      "Matrix product|4 × 6 weights",
      "Broadcast bias|6 offsets",
      "Activations|8 × 6",
    ],
    mlp: [
      "Input|4 features",
      "Hidden layer|4 → 8 · ReLU",
      "Logits|8 → 3",
      "Softmax|3 probabilities",
    ],
    forward: [
      "Input|x = 2",
      "Hidden ReLU|max(0, 3x) = 6",
      "Prediction|0.5 × 6 = 3",
      "Squared loss|(3 − 1)² = 4",
    ],
    backprop: [
      "Loss gradient|2(3 − 1) = 4",
      "Output weight|4 × 6 = 24",
      "Hidden signal|4 × 0.5 = 2",
      "Input weight|2 × 2 = 4",
    ],
    conv: [
      "Input|8 × 8 × 3",
      "4 kernels|3 × 3 × 3",
      "Valid · stride 1|8 − 3 + 1 = 6",
      "Feature maps|6 × 6 × 4",
    ],
    pool: [
      "Input|8 × 8 × 4",
      "Window|2 × 2 · stride 2",
      "Channel max|[2,1,5,0] → 5",
      "Pooled maps|4 × 4 × 4",
    ],
    grouped: [
      "Input|8 × 8 × 4",
      "Split channels|2 groups of 2",
      "Per group|3 filters · same",
      "Concatenate|8 × 8 × 6",
    ],
    transposed: [
      "Input|4 × 4 × 1",
      "Spread values|3 × 3 · stride 2",
      "Add overlaps|padding 0",
      "Output|(4 − 1)×2 + 3 = 9",
    ],
    dimensions: [
      "Image|32 × 32 × 3",
      "Valid conv|5 × 5 · 6 filters",
      "Maps|28 × 28 × 6",
      "2 × 2 pool · s2|14 × 14 × 6",
    ],
    rnn: [
      "Initial state|h₀ = 0",
      "Read x₁|h₁ = f(x₁, h₀)",
      "Read x₂|h₂ = f(x₂, h₁)",
      "Read x₃|h₃ = f(x₃, h₂)",
    ],
    bptt: [
      "Final loss|∂L / ∂h₃",
      "Step 3 → 2|× ∂h₃ / ∂h₂",
      "Step 2 → 1|× ∂h₂ / ∂h₁",
      "Shared weights|sum contributions",
    ],
    stacked: [
      "Sequence|T × 16",
      "RNN layer 1|T × 32",
      "RNN layer 2|T × 64",
      "Last state|64 features",
    ],
    bidirectional: [
      "Sentence|x₁, x₂, x₃",
      "At token 2|x₁ → x₂ ← x₃",
      "Join states|32 + 32",
      "Context vector|64 features",
    ],
    seq2seq: [
      "Source|three tokens",
      "Encoder|h₁, h₂, h₃",
      "Decoder|start + context",
      "Generate|until end token",
    ],
    embedding: [
      "Token IDs|[4, 7, 4]",
      "Vocabulary|1000 × 64",
      "Gather rows|E₄, E₇, E₄",
      "Embeddings|3 × 64",
    ],
    transfer: [
      "New image|224 × 224 × 3",
      "Frozen CNN|feature extractor",
      "Global pool|512 features",
      "Train head|512 → 5 logits",
    ],
  };
  const stages = traces[name];
  if (!stages) return null;
  return (
    <svg viewBox="0 0 800 160" role="img" aria-label={specs[name].title}>
      {stages.map((stage, i) => {
        const [title, sub] = stage.split("|");
        return (
          <g key={stage} transform={`translate(${i * 202} 0)`}>
            <Box
              x={6}
              y={43}
              w={174}
              h={74}
              title={title}
              sub={sub}
              tone={i === 0 ? "cyan" : i === 3 ? "green" : "accent"}
            />
            {i < 3 && (
              <path
                d="M183 80h21m-7 -6 7 6 -7 6"
                fill="none"
                stroke="var(--muted)"
                strokeWidth="2"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function ArchDiagram({ name }: { name: string }) {
  const spec = specs[name];
  if (!spec) return null;
  return (
    <figure className="archDiagram" data-model={name}>
      <div className="archDiagramHead">
        <span className="eyebrow">Architecture Diagram</span>
        <strong>{spec.title}</strong>
      </div>
      <div className="archDiagramCanvas" tabIndex={0}>
        <RenderSvg name={name} />
      </div>
      <figcaption>{spec.caption}</figcaption>
    </figure>
  );
}
