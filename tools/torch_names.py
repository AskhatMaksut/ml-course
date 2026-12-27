"""Составить список имён PyTorch и torchvision для проверки полноты справочника.

    python tools/torch_names.py     (нужны torch и torchvision)

Пишет tools/ref/torch_names.json, его читает check_ref.py. Служебные и внутренние имена отброшены ниже.
"""
import inspect, json, re
from pathlib import Path
import torch, torchvision
import torch.nn as nn, torch.nn.functional as F, torch.optim as O, torch.nn.init as I, torch.utils.data as D
import torch.optim.lr_scheduler as S, torchvision.ops as P
from torch.overrides import get_testing_overrides
from torchvision import datasets
from torchvision.transforms import v2

INNER = re.compile(r"(_copy|_for_sparse|_backward|^norm_except_dim|^slice_inverse|^is_distributed|^feature_dropout|^qscheme|^mtia|^chalf|^gru|^lstm|_with_indices|^constant_pad_nd|^cosine_similarity_)$"
                   r"|^(fbgemm|quantize|miopen|cudnn|mkldnn|fake_quant|fused|dequant|q_|batch_norm_|native_|grid_sampler|sym_|int_repr|rnn_|gru_|lstm_|choose_)|_$")
# внутренние методы тензора, признаки редких устройств, удалённые функции
TENSOR = set("const_data_ptr grad_fn_ is_ipu is_maia is_mtia is_vulkan is_xla is_xpu is_mkldnn is_quantized is_sparse_csr_ ipu mtia chalf "
             "eig lstsq symeig solve qscheme reinforce volatile to_mkldnn data index name names align_to align_as has_names refine_names rename unflatten "
             "storage_type register_hook_ grad_dtype values indices".split())


def classes(m, base): return sorted(n for n in dir(m) if inspect.isclass(getattr(m, n)) and issubclass(getattr(m, n), base) and n[0] != "_")


top = {getattr(f, "__name__", "") for f in get_testing_overrides()}
top = sorted(n for n in top if n and n[0] != "_" and hasattr(torch, n) and not INNER.search(n))
names = {
    "torch: функции": top,
    "torch.Tensor": sorted(n for n in dir(torch.Tensor) if n[0] != "_" and not INNER.search(n) and n not in TENSOR and n not in top),
    "torch.linalg": [n for n in dir(torch.linalg) if n[0] != "_" and n.islower() and callable(getattr(torch.linalg, n)) and n not in ("common_notes", "matrix_sqrth")],
    "torch.distributions": [n for n in torch.distributions.__all__ if n[0].isupper() and n not in ("Distribution", "ExponentialFamily", "GeneralizedPareto")],
    "torch.nn": classes(nn, nn.Module), "torch.optim": classes(O, O.Optimizer), "lr_scheduler": classes(S, S.LRScheduler),
    "nn.init": [n for n in dir(I) if n.endswith("_") and n[0] != "_"],
    "utils.data": [n for n in D.__all__ if (n[0].isupper() and "Pipe" not in n and n != "DataChunk") or n.startswith(("default", "random", "get"))],
    "nn.functional": sorted(n for n in dir(F) if callable(getattr(F, n)) and n[0] != "_" and n.islower() and n[-1] != "_"
                            and getattr(getattr(F, n), "__module__", "") in ("torch.nn.functional", "torch._C._nn")
                            and not n.startswith(("has_", "handle_", "assert_", "scaled_mm", "scaled_addmm", "scaled_grouped", "grouped_mm")) and not n.endswith("_with_indices")),
    "torchvision.v2": [n for n in dir(v2) if n[0].isupper()], "torchvision.ops": P.__all__, "torchvision.datasets": datasets.__all__,
    "torchvision.models": [n for n in torchvision.models.list_models() if not n.startswith("quantized")],
}
out = Path(__file__).resolve().parent / "ref/torch_names.json"
out.write_text(json.dumps(names, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf8")
print(torch.__version__, {k: len(v) for k, v in names.items()})
