# PulmoScan — Frontend (React + Vite)

## Executar
```bash
npm install
npm run dev        # http://localhost:5173
```
Backend FastAPI em http://127.0.0.1:8000 (configurável em `.env` → `VITE_API_URL`).
<<<<<<< HEAD

## Rotas (hash)
| Rota | Tela |
|---|---|
| `#/patients` | Lista de pacientes |
| `#/patients/new` | Cadastrar paciente |
| `#/patients/:id` | Ficha do paciente (dados, médico, exames) |
| `#/doctors` | Médicos: lista + detalhes + pacientes atendidos |
| `#/doctors/:id` | Mesma tela com o médico selecionado |
| `#/doctors/new` | Cadastrar médico |

## Cadastros e exclusões integrados à API

- `POST /patients/`: cadastra paciente usando `name`, `cpf`, `birth_date`, `gender`, `observations` e `doctor_id`.
- `POST /doctors/`: cadastra médico usando `name`, `age` e `title`. A credencial é gerada pelo backend.
- `DELETE /patients/{id}` e `DELETE /doctors/{id}`: excluem logicamente os registros (soft delete).
- As exclusões pedem confirmação antes de enviar a requisição. O frontend trata a resposta `204 No Content` corretamente.
- A API deve estar ativa em `http://127.0.0.1:8000`; altere `VITE_API_URL` no `.env` se necessário.

## Ainda não implementado
Edição de cadastros, cadastro/visualização de exames e upload de fotos nesta versão.


## Atualização de cadastros e fotos
- Pacientes: abra a ficha e clique em **Atualizar informações**.
- Médicos: selecione o médico e clique no ícone de edição.
- As alterações usam `PATCH /patients/{id}` e `PATCH /doctors/{id}`.
- Fotos podem ser substituídas ou excluídas pelas rotas `PUT` e `DELETE` de `/photo`.
- O seletor de fotos permite ajustar o enquadramento horizontal e vertical e aplicar um recorte quadrado antes do envio.


## Identidade visual e fotos de perfil
- A marca PulmoScan utiliza a imagem de pulmões fornecida para o projeto no topo e no rodapé do menu lateral.
- As fotos de paciente e médico não possuem mais controles de alinhamento horizontal ou vertical.
- A prévia e a exibição usam enquadramento central automático (`object-fit: cover`).


## Módulo de exames na ficha do paciente
- Os exames aparecem dentro da ficha individual do paciente.
- `POST /exams/` envia `patient_id`, `doctor_id`, `file` e `observations` como `multipart/form-data`.
- `POST /exams/predict` permite pré-analisar uma imagem sem salvar o exame.
- `PATCH /exams/{exam_id}` atualiza as observações.
- `DELETE /exams/{exam_id}` exclui logicamente o exame.
- `GET /patients/{patient_id}` fornece os exames ativos da ficha; `GET /exams/?patient_id=...` também está disponível.
- A visualização usa `image_path` retornado pela API e `result`/`confidence` da classificação.

### Atenção: inconsistência encontrada no backend enviado
No código do backend fornecido, `src/modules/exams/models.py` declara o campo `img_path`, enquanto `src/modules/exams/service.py` cria o registro usando `image_path` e `src/modules/exams/schemas.py` também expõe `image_path`. Essa divergência precisa ser alinhada no backend para garantir que o `POST /exams/` persista e devolva a imagem corretamente. O frontend envia os campos do endpoint conforme `src/modules/exams/routes.py`; não alterei o backend nesta entrega.
=======
>>>>>>> c2db8ebb742738cc9d71623cf1fa0162f1593b53
